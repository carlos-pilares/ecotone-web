# New CRM — website enquiry ingestion (`Raw_Enquiries`)

Every valid website enquiry accepted by `POST /api/enquiry` is mirrored, best effort, into the
New CRM spreadsheet tab `Raw_Enquiries`. The mirror runs in a Next.js `after()` callback once the
response has been sent. It never changes the API response, the legacy sheet, `Raw_Leads`, the
Resend notification, Make or Brevo.

- Implementation: `lib/crmRawEnquiries.ts`
- Hooks: `app/api/enquiry/route.ts`, `app/api/enquiry/update-travel-date/route.ts`,
  `app/api/enquiry/update-other-dates/route.ts` (one `after()` call each)
- Tests: `npm run test:crm-raw-enquiries` (in-memory fake, no network)
- Recovery: `scripts/crmBackfillFromRawLeads.ts`

Delivery is **not guaranteed**. A timeout (~8 s), ingest-service outage or function termination
after the response leaves the CRM row missing; `Raw_Leads` remains the source of truth and the
backfill below restores missing rows.

## Environment variables

| Variable | Value | Notes |
|---|---|---|
| `CRM_INGESTION_ENABLED` | `true` | Master switch. Anything else disables all CRM writes. |
| `CRM_INGEST_URL` | Apps Script web-app `/exec` URL | Required for new-row ingestion. |
| `CRM_INGEST_SECRET` | Shared token | Required. Server-side only — never `NEXT_PUBLIC_*`, never logged. |
| `CRM_SPREADSHEET_ID` | New CRM spreadsheet ID | Required (follow-up updates + backfill reads). |
| `CRM_SHEET_TAB` | `Raw_Enquiries` | Optional, defaults to `Raw_Enquiries`. |
| `CRM_ALLOW_NON_PRODUCTION` | `true` | Local / Preview only. Never set in Production. |

Follow-up cell updates reuse `GOOGLE_SERVICE_ACCOUNT_EMAIL` / `GOOGLE_PRIVATE_KEY` (Editor on the
CRM spreadsheet). New-row inserts do **not** use the service account — they POST to the ingest
service only.

Outside Vercel Production (`VERCEL_ENV !== 'production'`), writes additionally require
`CRM_ALLOW_NON_PRODUCTION=true` **and** a reserved test-domain email; follow-up updates only touch
rows whose email is a test address.

## Destination schema

The 33 headers in `Raw_Enquiries!A1:AG1` are owned by the CRM. The website sends complete 33-field
rows; the ingest service owns insert positioning, locking and schema checks.

Duplicate protection: the ingest service returns `status: "duplicate"` when `enquiry_id` already
exists in column A (the website lead ID, identical to `Raw_Leads` `LEAD ID`).

### Write path (LockService ingest service)

New rows are written exclusively via `POST CRM_INGEST_URL` with JSON:

```json
{ "token": "<CRM_INGEST_SECRET>", "row": [ /* 33 normalized CRM fields */ ] }
```

Success bodies (validated in code — HTTP status alone is not enough):

```json
{ "ok": true, "status": "inserted" | "duplicate", "enquiry_id": "…", "row": 12 }
```

Failure bodies:

```json
{ "ok": false, "error": "unauthorized" | "…" }
```

The website **never** falls back to direct Google Sheets writes when the service fails. Ambiguous
timeouts do not retry the same POST from the same `after()` callback (the service may already have
committed under `LockService`). A later independent retry that receives `duplicate` is safe.

Live ingestion and `scripts/crmBackfillFromRawLeads.ts` share `writeCrmRawEnquiryRow` /
`createCrmIngestClient`.

Follow-up updates (`expected_arrival` / `expected_departure` / `message`) still patch cells via the
Sheets API; they never append rows.

## Mapping conventions

- `source_system` = `Ecotone website`, `entry_channel` = `Web form`, `processing_status` = `Pending`.
- `business_type` = `B2C` for every website enquiry at ingest (all form kinds). Internal
  classification only — not a form field; agents may reclassify later.
- `acquisition_source` / `acquisition_medium` use CRM display labels derived from UTMs
  (e.g. `meta` → `Meta`, `chatgpt.com` → `ChatGPT`, `paid_social` → `Paid social`,
  `cpc` → `Paid search`). Meta is never mapped to Facebook. Unlisted values are sentence-cased
  (`partner_site` → `Partner site`). A Google Ads click ID without UTMs gives `Google` /
  `Paid search`. Missing UTMs stay blank — never Direct or Organic.
- `utm_*` columns keep the original values unchanged. They come from the form's own campaign
  fields, then the shared website attribution touch (`payload.attribution`, see
  `lib/attribution.ts`), then the submit page URL query string.
- `landing_page`: the URL where the attribution touch was captured, otherwise the submit page URL.
- `travellers`: exact counts are written as numbers (`Just me` → `1`); ranges such as `3–4` or
  `5+` stay as text; `Not sure yet` stays blank.
- `expected_arrival` / `expected_departure` are only filled from confirmed fixed departures
  (`update-travel-date`). Free-text dates are never converted; `update-other-dates` stores them in
  `message` as `Preferred dates: …`.
- `country`, `organisation_name`, children fields: blank (not collected; country is never inferred
  from a phone prefix).
- `raw_payload` keeps the submitted JSON, including marketing consent when present.

## Isolation

CRM failures never affect the HTTP response, legacy sheet append, `Raw_Leads`, Resend, Make or
Brevo. Each path is independently try/caught.

## Recovery from `Raw_Leads`

```bash
# Dry run: lists enquiry IDs missing from the CRM
npx tsx --env-file=.env.local scripts/crmBackfillFromRawLeads.ts --since=2026-12-01
# Apply
npx tsx --env-file=.env.local scripts/crmBackfillFromRawLeads.ts --since=2026-12-01 --apply
```

The script reads `Raw_Leads` only, rebuilds rows with the live mapping (re-applying recorded
follow-up dates), skips IDs already in the CRM and posts only the missing ones through the ingest
service. It never writes via the Sheets API. Run it from one terminal at a time.

## Logs

All lines are prefixed `[crm/raw_enquiries]` and contain the enquiry ID only (no personal data,
never the ingest secret): `ingest appended` (includes `row`), `ingest duplicate`,
`ingest skipped reason=…`, `ingest rejected error=…`, `ingest timeout`, `ingest failed`, and the
matching `update …` lines for follow-ups.
