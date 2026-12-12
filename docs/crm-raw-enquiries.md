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

Delivery is **not guaranteed**. A timeout (~8 s), Google outage, header mismatch or function
termination after the response leaves the CRM row missing; `Raw_Leads` remains the source of
truth and the backfill below restores missing rows.

## Environment variables

| Variable | Value | Notes |
|---|---|---|
| `CRM_INGESTION_ENABLED` | `true` | Master switch. Anything else disables all CRM writes. |
| `CRM_SPREADSHEET_ID` | New CRM spreadsheet ID | Required. |
| `CRM_SHEET_TAB` | `Raw_Enquiries` | Optional, defaults to `Raw_Enquiries`. |
| `CRM_ALLOW_NON_PRODUCTION` | `true` | Local / Preview only. Never set in Production. |

Credentials reuse the existing `GOOGLE_SERVICE_ACCOUNT_EMAIL` / `GOOGLE_PRIVATE_KEY`. The service
account needs Editor access to the CRM spreadsheet (share with the service-account email, never
the key).

Outside Vercel Production (`VERCEL_ENV !== 'production'`), writes additionally require
`CRM_ALLOW_NON_PRODUCTION=true` **and** a reserved test-domain email; follow-up updates only touch
rows whose email is a test address.

## Destination schema

The 33 headers in `Raw_Enquiries!A1:AG1` are owned by the CRM. The code validates them exactly
before every write and never creates, renames, reorders or overwrites them. On mismatch nothing is
written and `[crm/raw_enquiries] ingest header_mismatch column=…` is logged.

Duplicate protection: rows are skipped when the `enquiry_id` (the website lead ID, identical to
`Raw_Leads` `LEAD ID`) already exists in column A.

### Write path (header-anchored append)

Rows are written with `spreadsheets.values.append` using:

- range `Raw_Enquiries!A1:AG1` (header-anchored — not `A:AG`)
- `insertDataOption=INSERT_ROWS`
- `valueInputOption=RAW`
- the complete 33-field row on every write (trailing blanks stay as `""`)

Anchoring the append search range on the header row keeps new data under column A even when
disconnected data islands exist elsewhere on the sheet. After each append the code checks
`tableRange` / `updates.updatedRange` (must start at column A and end at AG) and verifies the
`enquiry_id` is present in column A. Misaligned writes are logged as `ingest misaligned` and are
never treated as success. Ambiguous timeouts re-check column A before any retry so a committed
row is not appended twice. Live ingestion and `scripts/crmBackfillFromRawLeads.ts` share
`appendCrmRawEnquiryRows`.

## Mapping conventions

- `source_system` = `Ecotone website`, `entry_channel` = `Web form`, `processing_status` = `Pending`.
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
- `raw_payload`: the complete validated payload JSON, including `attribution` (original UTMs,
  Google Ads click IDs, landing page, capture time and `origin`: `current_url` or `stored_touch`)
  when the visitor arrived with campaign evidence.

## Synthetic records — exclusion rule

Test records live in the same tab as real enquiries. Any future agent, automation or report that
reads `Raw_Enquiries` (or Contacts / Opportunities derived from it) **must exclude** a row when
either condition holds:

1. `enquiry_id` starts with `TEST` (case-insensitive), e.g. `TEST-001`; or
2. `email` uses a reserved test domain: `example.com`, `example.org`, `example.net` (including
   subdomains), or a domain ending in `.test`, `.invalid` or `.example`.

Excluded rows must not be processed into Contacts or Opportunities, must not receive outreach, and
must not count in commercial reporting (lead volumes, conversion, attribution, revenue). Agents
should leave them `Pending` (or mark them with a non-commercial status agreed in the CRM) rather
than deleting them, so tests remain verifiable.

Reference implementation: `isSyntheticCrmEnquiry({ enquiryId, email })` in
`lib/crmRawEnquiries.ts`. Only reserved-domain emails can be written from Local / Preview, so
every non-production record satisfies rule 2.

Known synthetic record: `ECO-261211-7DQ2` (`crm-integration-test@example.com`, live integration
test, 11 Dec 2026).

## Production rollback

The CRM mirror is fully controlled by `CRM_INGESTION_ENABLED`; no code rollback is needed.

1. Vercel → Project → Settings → Environment Variables → Production: set
   `CRM_INGESTION_ENABLED` to `false` (or delete it).
2. Redeploy the current production deployment (Deployments → ⋯ → Redeploy) so the new value is
   applied. Environment changes do not affect running deployments until redeployed.
3. Confirm in the logs that new submissions show
   `[crm/raw_enquiries] ingest skipped reason=not_enabled`.

Website forms, the legacy sheet, `Raw_Leads`, Resend, Make and Brevo continue unchanged throughout.
Rows already written to the CRM are left in place.

To restore any enquiries missed while disabled, re-enable the flag, redeploy, then run the backfill.

## Recovery from `Raw_Leads`

```bash
# Dry run: lists enquiry IDs missing from the CRM
npx tsx --env-file=.env.local scripts/crmBackfillFromRawLeads.ts --since=2026-12-01
# Apply
npx tsx --env-file=.env.local scripts/crmBackfillFromRawLeads.ts --since=2026-12-01 --apply
```

The script reads `Raw_Leads` only, rebuilds rows with the live mapping (re-applying recorded
follow-up dates), skips IDs already in the CRM and appends only the missing ones. It touches Google
Sheets only — no Resend, Brevo or Make. Run it from one terminal at a time.

## Logs

All lines are prefixed `[crm/raw_enquiries]` and contain the enquiry ID only (no personal data):
`ingest appended`, `ingest duplicate`, `ingest skipped reason=…`, `ingest header_mismatch`,
`ingest timeout`, `ingest failed`, and the matching `update …` lines for follow-ups.
