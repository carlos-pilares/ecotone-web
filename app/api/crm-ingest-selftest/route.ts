import { NextResponse } from 'next/server'

import {
  CRM_RAW_ENQUIRIES_COLUMN_COUNT,
  CRM_RAW_ENQUIRIES_HEADERS,
  createCrmIngestClient,
  createCrmSheetValuesApi,
  crmRecordToRow,
  ensureCrmRowWidth,
  fetchCrmIngestJson,
  parseCrmIngestServiceResponse,
  type CrmRawEnquiryRecord,
} from '@/lib/crmRawEnquiries'

export const runtime = 'nodejs'

/**
 * Preview-only regression against the deployed LockService ingest endpoint.
 * Gated by MAKE_LEAD_EMAIL_SECRET so the CRM ingest secret never leaves the server.
 *
 *   POST /api/crm-ingest-selftest
 *   Authorization: Bearer <MAKE_LEAD_EMAIL_SECRET>
 */
export async function POST(request: Request) {
  if (process.env.VERCEL_ENV === 'production') {
    return NextResponse.json({ ok: false, error: 'forbidden' }, { status: 403 })
  }
  if (process.env.CRM_ALLOW_NON_PRODUCTION?.trim() !== 'true') {
    return NextResponse.json({ ok: false, error: 'non_production_not_allowed' }, { status: 403 })
  }

  const expected = process.env.MAKE_LEAD_EMAIL_SECRET?.trim()
  const auth = request.headers.get('authorization')?.trim() ?? ''
  if (!expected || auth !== `Bearer ${expected}`) {
    return NextResponse.json({ ok: false, error: 'unauthorized' }, { status: 401 })
  }

  const ingestUrl = process.env.CRM_INGEST_URL?.trim()
  const ingestSecret = process.env.CRM_INGEST_SECRET?.trim()
  const spreadsheetId = process.env.CRM_SPREADSHEET_ID?.trim()
  const sheetTab = process.env.CRM_SHEET_TAB?.trim() || 'Raw_Enquiries'
  if (!ingestUrl || !ingestSecret || !spreadsheetId) {
    return NextResponse.json({ ok: false, error: 'missing_crm_config' }, { status: 500 })
  }

  const checks: Array<{ name: string; ok: boolean; detail?: string }> = []
  const check = (name: string, ok: boolean, detail?: string) => {
    checks.push({ name, ok, detail })
  }

  const stamp = Date.now().toString(36).toUpperCase()
  const sample = (id: string, travellers: number | string = 2): CrmRawEnquiryRecord => {
    const row = Object.fromEntries(CRM_RAW_ENQUIRIES_HEADERS.map((h) => [h, ''])) as CrmRawEnquiryRecord
    row.enquiry_id = id
    row.received_at = new Date().toISOString()
    row.source_system = 'Ecotone website'
    row.business_type = 'B2C'
    row.full_name = 'Ingest Selftest'
    row.email = 'ingest-selftest@example.com'
    row.product_interest = 'Selftest'
    row.travellers = travellers
    row.message = 'selftest'
    row.entry_channel = 'Web form'
    row.landing_page = 'https://www.ecotone.eco/test'
    row.raw_payload = JSON.stringify({
      enquiryId: id,
      marketingConsent: { selection: 'email', version: '2026-12-11' },
    })
    row.processing_status = 'Pending'
    return row
  }

  try {
    // 1) Auth rejection (invalid token) — JSON body, not HTML
    const unauthorizedRaw = await fetchCrmIngestJson(
      ingestUrl,
      { token: 'definitely-not-the-secret', row: ensureCrmRowWidth(['AUTH-FAIL', ...Array(32).fill('')]) },
      { timeoutMs: 20000 },
    )
    const unauthorized = parseCrmIngestServiceResponse(unauthorizedRaw)
    check(
      'auth: invalid token rejected',
      unauthorized.ok === false && unauthorized.error === 'unauthorized',
      JSON.stringify(unauthorized),
    )

    const sheets = createCrmSheetValuesApi(process.env)
    const before = await sheets.getEnquiryColumnA({ spreadsheetId, sheetTab })
    const sentinelId = before.columnA.get(2) ?? ''
    const occupiedBefore = [...before.columnA.entries()]
      .filter(([row, value]) => row > 1 && value)
      .map(([row, value]) => ({ row, value }))

    const client = createCrmIngestClient(process.env)

    // 2) Insert synthetic row
    const id = `TEST-INGEST-${stamp}`
    const inserted = await client.postRow(crmRecordToRow(sample(id, '3–4')), { timeoutMs: 20000 })
    check(
      'insert: ok inserted',
      inserted.ok === true && inserted.status === 'inserted' && inserted.enquiry_id === id,
      JSON.stringify(inserted),
    )

    // 3) Duplicate
    const dup = await client.postRow(crmRecordToRow(sample(id, '3–4')), { timeoutMs: 20000 })
    check(
      'duplicate: same enquiry_id',
      dup.ok === true && dup.status === 'duplicate' && dup.enquiry_id === id,
      JSON.stringify(dup),
    )

    // 4) Concurrent inserts
    const concurrentIds = Array.from({ length: 6 }, (_, i) => `TEST-CONC-${stamp}-${i + 1}`)
    const concurrent = await Promise.all(
      concurrentIds.map((cid) =>
        client.postRow(crmRecordToRow(sample(cid)), { timeoutMs: 30000 }),
      ),
    )
    check(
      'concurrent: all ok',
      concurrent.every((r) => r.ok && (r.status === 'inserted' || r.status === 'duplicate')),
      JSON.stringify(concurrent.filter((r) => !r.ok)),
    )
    check(
      'concurrent: all inserted (no silent drop)',
      concurrent.filter((r) => r.ok && r.status === 'inserted').length === concurrentIds.length,
      `${concurrent.filter((r) => r.ok && r.status === 'inserted').length}/${concurrentIds.length}`,
    )

    // 5) Existing row stability (row 2 sentinel unchanged when present)
    const after = await sheets.getEnquiryColumnA({ spreadsheetId, sheetTab })
    if (sentinelId) {
      check(
        'stability: early row enquiry_id unchanged',
        (after.columnA.get(2) ?? '') === sentinelId,
        `before=${sentinelId} after=${after.columnA.get(2) ?? ''}`,
      )
    } else {
      check('stability: skipped (empty row 2)', true)
    }
    for (const { row, value } of occupiedBefore.slice(0, 5)) {
      check(
        `stability: row ${row} preserved`,
        (after.columnA.get(row) ?? '') === value,
        `expected=${value} found=${after.columnA.get(row) ?? ''}`,
      )
    }

    // 6) Persisted width / marketing consent / travellers text
    if (inserted.ok) {
      const tab = sheetTab.includes(' ') ? `'${sheetTab}'` : sheetTab
      const got = await sheets.get({
        spreadsheetId,
        range: `${tab}!A${inserted.row}:AG${inserted.row}`,
      })
      const cells = got.data.values?.[0] ?? []
      check('persisted enquiry_id', cells[0] === id, String(cells[0]))
      check(
        'persisted marketingConsent',
        String(cells[25] ?? '').includes('marketingConsent'),
        String(cells[25] ?? '').slice(0, 60),
      )
      check('persisted travellers range', String(cells[11]) === '3–4', String(cells[11]))
      check(
        'row covers schema',
        ensureCrmRowWidth(cells as string[]).length === CRM_RAW_ENQUIRIES_COLUMN_COUNT,
      )
    }

    // 7) Timeout recovery contract: hanging client must not double-post from safe wrapper
    // (covered by unit tests; here confirm duplicate path after a successful insert).
    check('timeout recovery: duplicate path available', dup.ok === true && dup.status === 'duplicate')
  } catch (error) {
    check('selftest threw', false, error instanceof Error ? error.message : 'unknown')
  }

  const failed = checks.filter((c) => !c.ok).length
  return NextResponse.json({
    ok: failed === 0,
    failed,
    checks,
  })
}
