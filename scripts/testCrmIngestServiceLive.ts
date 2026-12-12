/**
 * Live checks against the deployed LockService CRM ingest Apps Script.
 *
 * Local (no secret required): auth rejection with an invalid token.
 * Full suite (insert / duplicate / concurrent / stability): run on Preview via
 *   POST /api/crm-ingest-selftest
 *   Authorization: Bearer $MAKE_LEAD_EMAIL_SECRET
 *
 *   npx tsx --env-file=.env.crm-ingest.local scripts/testCrmIngestServiceLive.ts
 */
import {
  ensureCrmRowWidth,
  fetchCrmIngestJson,
  parseCrmIngestServiceResponse,
} from '../lib/crmRawEnquiries'

async function main() {
  const url = process.env.CRM_INGEST_URL?.trim()
  if (!url) throw new Error('Missing CRM_INGEST_URL')

  let failed = 0
  const check = (name: string, ok: boolean, detail = '') => {
    if (!ok) failed++
    console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`)
  }

  const unauthorizedRaw = await fetchCrmIngestJson(
    url,
    { token: 'invalid-token', row: ensureCrmRowWidth(['AUTH-PROBE', ...Array(32).fill('')]) },
    { timeoutMs: 30000 },
  )
  const unauthorized = parseCrmIngestServiceResponse(unauthorizedRaw)
  check(
    'auth: invalid token → ok:false unauthorized',
    unauthorized.ok === false && unauthorized.error === 'unauthorized',
    JSON.stringify(unauthorized),
  )

  const secret = process.env.CRM_INGEST_SECRET?.trim()
  if (!secret || secret === '[SENSITIVE]') {
    console.log(
      'SKIP full insert/duplicate/concurrent suite locally (CRM_INGEST_SECRET not available). Use Preview /api/crm-ingest-selftest.',
    )
  } else {
    // Optional local full suite when secret is present in the env file.
    const { createCrmIngestClient, crmRecordToRow, CRM_RAW_ENQUIRIES_HEADERS } = await import(
      '../lib/crmRawEnquiries'
    )
    type Rec = import('../lib/crmRawEnquiries').CrmRawEnquiryRecord
    const sample = (id: string): Rec => {
      const row = Object.fromEntries(CRM_RAW_ENQUIRIES_HEADERS.map((h) => [h, ''])) as Rec
      row.enquiry_id = id
      row.received_at = new Date().toISOString()
      row.source_system = 'Ecotone website'
      row.full_name = 'Local Live'
      row.email = 'local-live@example.com'
      row.travellers = 2
      row.processing_status = 'Pending'
      row.raw_payload = JSON.stringify({ enquiryId: id })
      return row
    }
    const client = createCrmIngestClient(process.env)
    const id = `TEST-LOCAL-${Date.now().toString(36).toUpperCase()}`
    const inserted = await client.postRow(crmRecordToRow(sample(id)), { timeoutMs: 30000 })
    check('insert', inserted.ok === true && inserted.status === 'inserted', JSON.stringify(inserted))
    const dup = await client.postRow(crmRecordToRow(sample(id)), { timeoutMs: 30000 })
    check('duplicate', dup.ok === true && dup.status === 'duplicate', JSON.stringify(dup))
  }

  console.log('SUMMARY', { failed })
  if (failed) process.exit(2)
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error)
  process.exit(1)
})
