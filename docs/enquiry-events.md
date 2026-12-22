# Website enquiry events (`enquiry.created`)

The website registers a durable `enquiry.created` event after a successful
`POST /api/enquiry`. Phase B adds a generic dispatcher. The first configurable
destination is the authenticated Make gateway. Production destinations stay
inactive until a later approved release.

- Implementation: `lib/enquiryEvents.ts`
- Hook: `app/api/enquiry/route.ts` (after Sheets + Resend succeed)
- Recovery: piggyback on the next successful enquiry, plus authenticated
  `POST/GET /api/enquiry-events/recover`
- Acknowledgement: `POST /api/enquiry-events/ack`
- Tests: `npm run test:enquiry-events`
- Isolated outbox validation: `npm run test:enquiry-events-isolated`
- Isolated dispatch validation: `npm run test:enquiry-events-dispatch`

`POST /api/enquiry` still returns `{ ok: true, leadId }` only when the legacy
sheet, `Raw_Leads` and Resend all succeed. Event registration and dispatch never
change that response.

## Why registration is not a background-only task

Vercel Hobby cannot run frequent cron jobs, and `after()` can fail or be cut off
before an outbox write. The website therefore registers the event in the request
after persistence succeeds. Registration failure is logged and never changes the
enquiry response. If the process dies after `Raw_Leads` is written, recovery
rebuilds the missing event from `Raw_Leads` using the same stable event ID.

## Event contract

One event per enquiry and type. The event ID is stable:

```text
enquiry.created:{enquiryId}
```

Example: `enquiry.created:TEST-261222-PHB1`.

Retries and recovery reuse that ID. Concurrent writers collapse extra outbox rows
to `REGISTRATION STATUS=duplicate`, leaving one canonical registered event.

The destination payload is metadata only. It does not include name, email, phone
or message.

```json
{
  "specversion": "1.0",
  "id": "enquiry.created:TEST-261222-PHB1",
  "type": "enquiry.created",
  "source": "ecotone.website",
  "time": "2026-12-22T09:00:00.000Z",
  "datacontenttype": "application/json",
  "data": {
    "schemaVersion": 1,
    "enquiryId": "TEST-261222-PHB1",
    "kind": "plan_journey",
    "flowType": "",
    "formSource": "",
    "typeOfLead": "Plan a journey",
    "campaignName": "",
    "landingPage": "https://www.ecotone.eco/",
    "conversationChannel": "Email",
    "acquisitionChannel": "Web Form",
    "isSynthetic": true,
    "persistedAt": "2026-12-22T09:00:00.000Z"
  }
}
```

| Field | Meaning |
|---|---|
| `id` | Stable event ID. Destinations must treat this as the idempotency key. |
| `type` | Always `enquiry.created`. |
| `source` | Always `ecotone.website`. |
| `time` / `data.persistedAt` | Enquiry persistence timestamp. |
| `data.schemaVersion` | `1`. |
| `data.enquiryId` | Website lead ID, identical to `Raw_Leads` `LEAD ID`. |
| `data.isSynthetic` | `true` for reserved test-domain emails or `TEST`-prefixed IDs. |

## Dispatcher contract

The dispatcher POSTs the event JSON to each configured destination.

Make gateway (`make_gateway`):

| Item | Value |
|---|---|
| URL | `ENQUIRY_EVENT_DEST_MAKE_GATEWAY_URL` |
| Auth header | `x-make-apikey: ENQUIRY_EVENT_DEST_MAKE_GATEWAY_API_KEY` |
| Body | Phase A/B `enquiry.created` JSON |
| HTTP 200 or 202 | `accepted`, not `processed` |
| Any other status, timeout or network error | `failed`, retryable |
| `Idempotency-Key` | Same value as the event `id` |

The API key and destination URL are server-side only. Logs may include the
destination name, event ID and HTTP status. They must never include the API key.

Dispatch runs only when:

1. Events are enabled.
2. Destinations are fully configured.
3. The CRM mirror row exists and `CRM MIRROR STATUS` is `ready`.
4. The event is synthetic, unless `ENQUIRY_EVENT_ALLOW_LIVE_LEADS=true`.

Phase B local implementation keeps live-lead dispatch off. Production
destination variables stay unset.

Retryable rows are `pending`, `failed`, and `accepted` rows whose `UPDATED AT`
is older than `ENQUIRY_EVENT_PROCESSED_TIMEOUT_MS` (default 15 minutes). The
next successful enquiry, CRM mirror completion, or authenticated recover call
retries them with the same event ID and `Idempotency-Key`. A fresh `accepted`
row waits for a later `processed` acknowledgement. `processed` is terminal.

Destinations must treat the event `id` as the idempotency key. A retry after
HTTP acceptance must reuse the existing contact, opportunity and communication
for that event. It must not create a second copy of any of them.

CRM mirror status refresh writes only `CRM MIRROR STATUS`. It leaves
`UPDATED AT` unchanged so an accepted-without-processed timeout can expire.

## Outbox contract

Tab on the website spreadsheet (`GOOGLE_SPREADSHEET_ID`): `Enquiry_Events`.

| Column | Header | Notes |
|---|---|---|
| A | `EVENT ID` | Stable ID, `enquiry.created:{enquiryId}`. |
| B | `EVENT TYPE` | `enquiry.created`. |
| C | `SCHEMA VERSION` | `1`. |
| D | `ENQUIRY ID` | Website lead ID. |
| E | `CREATED AT` | Event time. |
| F–L | Kind, flow, form, lead type, campaign, landing page, channel | Routing metadata. |
| M | `IS SYNTHETIC` | `true` or `false`. |
| N | `REGISTRATION STATUS` | `registered` or `duplicate`. |
| O | `DISPATCH STATUS` | See table below. |
| P | `DESTINATION RESULTS` | JSON object keyed by destination name. |
| Q | `ATTEMPTS` | Failed dispatch or acknowledgement count. |
| R | `LAST ERROR` | Last destination error, truncated. |
| S | `UPDATED AT` | Last outbox write. |
| T | `CRM MIRROR STATUS` | `pending` until `Raw_Enquiries` contains the enquiry ID, then `ready`. |

| Status | Meaning |
|---|---|
| `disabled` | Destinations are off. |
| `pending` | Ready to deliver, or waiting for CRM mirror readiness. |
| `accepted` | Destination webhook accepted the event. |
| `processed` | Downstream processing confirmed. |
| `failed` | Delivery or processing failed; retryable. |

## Acknowledgement contract

`POST /api/enquiry-events/ack`

### Authentication

| Item | Rule |
|---|---|
| Secret | `ENQUIRY_EVENTS_SECRET`. If unset, falls back to `MAKE_LEAD_EMAIL_SECRET`. |
| Header | `x-enquiry-events-secret: <secret>` |
| Alternate header | `Authorization: Bearer <secret>` |
| Missing server secret | HTTP `500`, `{ "ok": false }` |
| Missing or wrong secret | HTTP `401`, `{ "ok": false }` |

### Request

```json
{
  "eventId": "enquiry.created:TEST-261222-PHB1",
  "destination": "make_gateway",
  "status": "processed",
  "error": ""
}
```

`accepted` means the destination received the event. `processed` means
downstream work finished. `processed` is terminal for that destination.

### Responses

| HTTP | Body | When |
|---|---|---|
| `200` | `{ "ok": true, "eventId": "...", "dispatchStatus": "processed" }` | Outbox row updated. |
| `400` | `{ "ok": false }` | Invalid JSON or fields. |
| `401` | `{ "ok": false }` | Missing or wrong secret. |
| `404` | `{ "ok": false, "status": "not_found" }` | No outbox row for `eventId`. |
| `409` | `{ "ok": false, "status": "rejected" }` | Events disabled or invalid after auth. |
| `500` | `{ "ok": false, "status": "failed" }` | Outbox write failed or timed out. |

## Recovery contract

`GET` or `POST /api/enquiry-events/recover`

Uses the same authentication as acknowledgement. Recovery registers missing
post-go-live events, then retries pending, failed, and stale accepted
dispatches with the same event ID.

## Environment variables

Do not set destination variables in Production. Do not set
`ENQUIRY_EVENTS_ENABLED=true` in Production until a later approved release.

| Variable | Notes |
|---|---|
| `ENQUIRY_EVENTS_ENABLED` | `true` registers events. Default: off. |
| `ENQUIRY_EVENTS_GO_LIVE_AT` | ISO-8601 timestamp. Recovery refuses to run if missing. |
| `ENQUIRY_EVENTS_SHEET_TAB` | Default: `Enquiry_Events`. |
| `ENQUIRY_EVENTS_SECRET` | Recover/ack secret. Falls back to `MAKE_LEAD_EMAIL_SECRET`. |
| `ENQUIRY_EVENT_DESTINATIONS` | Comma-separated names. Phase B local value: `make_gateway`. Leave empty in Production. |
| `ENQUIRY_EVENT_DEST_MAKE_GATEWAY_URL` | Staging Make gateway URL. |
| `ENQUIRY_EVENT_DEST_MAKE_GATEWAY_API_KEY` | Sent as `x-make-apikey`. Never log this value. |
| `ENQUIRY_EVENT_ALLOW_LIVE_LEADS` | Must stay unset/false in Phase B. |
| `ENQUIRY_EVENT_PROCESSED_TIMEOUT_MS` | Milliseconds after `accepted` before a retry if `processed` never arrives. Default: `900000`. |
| `GOOGLE_SPREADSHEET_ID` | Website spreadsheet for `Raw_Leads` and `Enquiry_Events`. |
| `GOOGLE_SERVICE_ACCOUNT_EMAIL` / `GOOGLE_PRIVATE_KEY` | Outbox Sheets credentials. |
| `CRM_SPREADSHEET_ID` / `CRM_SHEET_TAB` | Read-only CRM mirror readiness lookup. |

Destinations enable only when every listed name has a URL, and `make_gateway`
also has an API key.

## Rollback

Unset `ENQUIRY_EVENT_DESTINATIONS` or set `ENQUIRY_EVENTS_ENABLED` to anything
other than `true`. Forms, Sheets, Resend, CRM mirror, Make schedules and Brevo
continue unchanged.
