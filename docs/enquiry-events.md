# Website enquiry events (`enquiry.created`)

Phase A registers a durable, website-wide `enquiry.created` event after a successful
`POST /api/enquiry`. External destinations stay disabled. Existing Make schedules,
Brevo rules, CRM identity logic, forms and analytics are unchanged.

- Implementation: `lib/enquiryEvents.ts`
- Hook: `app/api/enquiry/route.ts` (after Sheets + Resend succeed)
- Recovery: piggyback on the next successful enquiry, plus authenticated
  `POST/GET /api/enquiry-events/recover`
- Acknowledgement: `POST /api/enquiry-events/ack`
- Tests: `npm run test:enquiry-events`
- Isolated spreadsheet validation: `npm run test:enquiry-events-isolated`

Phase A does not deploy destinations, does not call Make, and does not change the
enquiry HTTP contract. `POST /api/enquiry` still returns `{ ok: true, leadId }`
only when the legacy sheet, `Raw_Leads` and Resend all succeed. Event registration
runs after that persistence and never changes the response.

## Why registration is not a background-only task

Vercel Hobby cannot run frequent cron jobs, and `after()` can fail or be cut off
before an outbox write. Phase A therefore registers the event in the request
after persistence succeeds. Registration failure is logged and never changes the
enquiry response. If the process dies after `Raw_Leads` is written, recovery
rebuilds the missing event from `Raw_Leads` using the same stable event ID.

## Event contract

One event per enquiry and type. The event ID is stable:

```text
enquiry.created:{enquiryId}
```

Example: `enquiry.created:ECO-261222-ABCD`.

Retries and recovery reuse that ID. Concurrent writers collapse extra outbox rows
to `REGISTRATION STATUS=duplicate`, leaving one canonical registered event.

The in-memory / future destination payload is metadata only. It does not include
name, email, phone or message.

```json
{
  "specversion": "1.0",
  "id": "enquiry.created:ECO-261222-ABCD",
  "type": "enquiry.created",
  "source": "ecotone.website",
  "time": "2026-12-22T09:00:00.000Z",
  "datacontenttype": "application/json",
  "data": {
    "schemaVersion": 1,
    "enquiryId": "ECO-261222-ABCD",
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
| `type` | Always `enquiry.created` in Phase A. |
| `source` | Always `ecotone.website`. |
| `time` / `data.persistedAt` | Enquiry persistence timestamp. |
| `data.schemaVersion` | `1`. |
| `data.enquiryId` | Website lead ID, identical to `Raw_Leads` `LEAD ID`. |
| `data.isSynthetic` | `true` for reserved test-domain emails or synthetic CRM IDs. |

Phase A stores this metadata on the outbox. It does not POST the payload to any
external destination.

## Outbox contract

New tab on the website spreadsheet (`GOOGLE_SPREADSHEET_ID`): `Enquiry_Events`.
The website creates the tab and writes headers if they are missing. A header
mismatch fails registration.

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
| O | `DISPATCH STATUS` | See table below. Phase A writes `disabled`. |
| P | `DESTINATION RESULTS` | JSON object keyed by destination name. Phase A writes `{}`. |
| Q | `ATTEMPTS` | Failed acknowledgement count. |
| R | `LAST ERROR` | Last destination error, truncated. |
| S | `UPDATED AT` | Last outbox write. |
| T | `CRM MIRROR STATUS` | `pending` until `Raw_Enquiries` contains the enquiry ID, then `ready`. |

Dispatch status values:

| Status | Meaning |
|---|---|
| `disabled` | Destinations are off (Phase A). |
| `pending` | Ready to deliver. |
| `accepted` | Destination webhook accepted the event. |
| `processed` | Downstream processing confirmed. |
| `failed` | Delivery or processing failed. |

Webhook HTTP 200 is **accepted**, not **processed**. A later Make scenario must
call `/api/enquiry-events/ack` with `status=processed` after it finishes.

CRM processing, when destinations are enabled later, must wait until
`Raw_Enquiries` contains the enquiry ID and `CRM MIRROR STATUS` is `ready`.
Phase A still leaves destinations disabled, so a ready mirror does not trigger
Make.

## Acknowledgement contract

`POST /api/enquiry-events/ack`

This endpoint records destination progress on the canonical outbox row. It does
not send the event and does not enable destinations.

### Authentication

Required on every request.

| Item | Rule |
|---|---|
| Secret | `ENQUIRY_EVENTS_SECRET`. If unset, falls back to `MAKE_LEAD_EMAIL_SECRET`. |
| Header | `x-enquiry-events-secret: <secret>` |
| Alternate header | `Authorization: Bearer <secret>` |
| Comparison | Timing-safe equality. Length mismatch is unauthorized. |
| Missing server secret | HTTP `500`, `{ "ok": false }` |
| Missing or wrong secret | HTTP `401`, `{ "ok": false }` |

The secret is server-side only. Do not put it in `NEXT_PUBLIC_*` variables, logs,
or destination payloads.

### Request

`Content-Type: application/json`

```json
{
  "eventId": "enquiry.created:ECO-261222-ABCD",
  "destination": "make_crm_v3",
  "status": "accepted",
  "error": ""
}
```

| Field | Required | Rules |
|---|---|---|
| `eventId` | Yes | Stable event ID. |
| `destination` | Yes | Destination name, for example `make_crm_v3`. |
| `status` | Yes | `accepted`, `processed`, or `failed`. |
| `error` | No | Used when `status=failed`. Stored truncated to 180 characters. |

`accepted` means the destination received the event. `processed` means downstream
work finished. `processed` is terminal for that destination: a later `accepted`
or `failed` acknowledgement is ignored and the row stays `processed`.

Phase A can accept acknowledgements against the outbox, but destinations remain
disabled and the website does not dispatch events.

### Responses

| HTTP | Body | When |
|---|---|---|
| `200` | `{ "ok": true, "eventId": "...", "dispatchStatus": "accepted" }` | Outbox row updated, or a stale ack was ignored because the destination is already `processed`. |
| `400` | `{ "ok": false }` | Invalid JSON, or missing `eventId` / `destination` / valid `status`. |
| `401` | `{ "ok": false }` | Missing or wrong secret. |
| `404` | `{ "ok": false, "status": "not_found" }` | No outbox row for `eventId`. |
| `409` | `{ "ok": false, "status": "rejected" }` | Events disabled, missing spreadsheet, or invalid fields after auth. |
| `500` | `{ "ok": false }` or `{ "ok": false, "status": "failed" }` | Secret not configured, or the outbox write failed / timed out. |

A failed acknowledgement leaves the previous outbox state unchanged so the
destination can retry.

## Recovery contract

`GET` or `POST /api/enquiry-events/recover`

Uses the same authentication as acknowledgement.

Recovery scans `Raw_Leads` newest-first, up to 25 missing events, and registers
any enquiry created on or after `ENQUIRY_EVENTS_GO_LIVE_AT` that has no canonical
outbox row. Historical leads before go-live are ignored. If go-live is missing
or invalid, recovery refuses to run.

| HTTP | Body | When |
|---|---|---|
| `200` | `{ "ok": true, "registered": 1, "scanned": 3 }` | Scan finished. |
| `200` | `{ "ok": true, "skipped": "missing_go_live" }` | Events off, spreadsheet missing, or go-live missing. |
| `401` | `{ "ok": false }` | Missing or wrong secret. |
| `500` | `{ "ok": false }` or `{ "ok": false, "status": "failed" }` | Secret not configured, scan failed, or timed out. |

Successful `POST /api/enquiry` also runs recovery after registering its own
event. That path does not use the recover HTTP endpoint.

## Environment variables

Leave destination variables empty in Phase A. Do not set
`ENQUIRY_EVENTS_ENABLED=true` in Production until a later approved release.

| Variable | Required in Phase A | Notes |
|---|---|---|
| `ENQUIRY_EVENTS_ENABLED` | No | `true` registers events. Any other value keeps current enquiry behaviour. Default: off. |
| `ENQUIRY_EVENTS_GO_LIVE_AT` | Yes, if recovery should run | ISO-8601 timestamp. Recovery ignores earlier `Raw_Leads` and skips if this is missing or invalid. |
| `ENQUIRY_EVENTS_SHEET_TAB` | No | Outbox tab. Default: `Enquiry_Events`. |
| `ENQUIRY_EVENTS_SECRET` | Yes, for recover/ack | Shared secret for acknowledgement and recovery. Falls back to `MAKE_LEAD_EMAIL_SECRET`. |
| `ENQUIRY_EVENT_DESTINATIONS` | No | Comma-separated destination names. Leave empty in Phase A. |
| `ENQUIRY_EVENT_DEST_<NAME>_URL` | No | Destination webhook URL. `<NAME>` is the destination name uppercased, with non-alphanumerics replaced by `_`. Example: `make_crm_v3` → `ENQUIRY_EVENT_DEST_MAKE_CRM_V3_URL`. Destinations stay disabled unless every listed name has a URL. Phase A still does not dispatch. |
| `GOOGLE_SPREADSHEET_ID` | Yes, if events are enabled | Website spreadsheet that holds `Raw_Leads` and `Enquiry_Events`. |
| `GOOGLE_SERVICE_ACCOUNT_EMAIL` | Yes, if events are enabled | Sheets writer for the outbox. |
| `GOOGLE_PRIVATE_KEY` | Yes, if events are enabled | Service-account key. Never commit or log. |
| `GOOGLE_SHEETS_NORMALIZED_TAB_NAME` | No | `Raw_Leads` tab override used by recovery. |
| `CRM_SPREADSHEET_ID` | Yes, for CRM readiness | Read-only lookup of `Raw_Enquiries` column A. |
| `CRM_SHEET_TAB` | No | CRM mirror tab. Default: `Raw_Enquiries`. |
| `MAKE_LEAD_EMAIL_SECRET` | Fallback only | Used when `ENQUIRY_EVENTS_SECRET` is unset. |

Destinations are enabled only when `ENQUIRY_EVENT_DESTINATIONS` lists one or more
names **and** every listed name has a URL. Phase A still does not POST to those
URLs. Keep both the name list and the URL variables unset.

## Recovery without Vercel Pro

1. Successful enquiry request registers its own event, then scans recent
   `Raw_Leads` created on or after `ENQUIRY_EVENTS_GO_LIVE_AT`.
2. Existing Make hourly/2-hourly scenarios can later call
   `/api/enquiry-events/recover` with `x-enquiry-events-secret`. This reuses
   current Make schedules. It does not require Vercel Pro or a new paid queue.

Do not add those Make calls in Phase A.

## Rollback

Set `ENQUIRY_EVENTS_ENABLED` to anything other than `true`. Forms, Sheets, Resend,
CRM mirror, Make and Brevo continue unchanged.
