import { NextResponse } from 'next/server'

import {
  dispatchPendingEnquiryEventsSafely,
  enquiryEventsSecret,
  recoverMissingEnquiryCreatedEventsSafely,
  secretsMatch,
} from '@/lib/enquiryEvents'

export const runtime = 'nodejs'

const LOG = '[api/enquiry-events/recover]'
const SECRET_HEADER = 'x-enquiry-events-secret'

function authorize(request: Request): NextResponse | null {
  const expected = enquiryEventsSecret()
  if (!expected) {
    console.error(`${LOG} misconfigured: missing enquiry events secret`)
    return NextResponse.json({ ok: false }, { status: 500 })
  }
  const provided =
    request.headers.get(SECRET_HEADER) ||
    request.headers.get('authorization')?.replace(/^Bearer\s+/i, '') ||
    null
  if (!secretsMatch(provided, expected)) {
    console.error(`${LOG} unauthorized`)
    return NextResponse.json({ ok: false }, { status: 401 })
  }
  return null
}

async function recover(request: Request) {
  const denied = authorize(request)
  if (denied) return denied
  const result = await recoverMissingEnquiryCreatedEventsSafely()
  const dispatch = await dispatchPendingEnquiryEventsSafely()
  if (result.status === 'recovered') {
    return NextResponse.json({
      ok: true,
      registered: result.registered,
      scanned: result.scanned,
      dispatch,
    })
  }
  if (result.status === 'skipped') {
    return NextResponse.json({ ok: true, skipped: result.reason, dispatch })
  }
  return NextResponse.json({ ok: false, status: result.status }, { status: 500 })
}

export async function POST(request: Request) {
  return recover(request)
}

export async function GET(request: Request) {
  return recover(request)
}
