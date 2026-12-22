import { NextResponse } from 'next/server'

import {
  acknowledgeEnquiryEventSafely,
  enquiryEventsSecret,
  secretsMatch,
} from '@/lib/enquiryEvents'

export const runtime = 'nodejs'

const LOG = '[api/enquiry-events/ack]'
const SECRET_HEADER = 'x-enquiry-events-secret'

function asString(value: unknown): string {
  return typeof value === 'string' ? value.trim() : ''
}

export async function POST(request: Request) {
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

  let raw: unknown
  try {
    raw = await request.json()
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 })
  }

  const body = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {}
  const eventId = asString(body.eventId)
  const destination = asString(body.destination)
  const status = asString(body.status)
  const error = asString(body.error)

  if (!eventId || !destination || !['accepted', 'processed', 'failed'].includes(status)) {
    return NextResponse.json({ ok: false }, { status: 400 })
  }

  const result = await acknowledgeEnquiryEventSafely({
    eventId,
    destination,
    status: status as 'accepted' | 'processed' | 'failed',
    error,
  })

  if (result.status === 'not_found') {
    console.info(`${LOG} not_found eventId=${eventId}`)
    return NextResponse.json({ ok: false, status: result.status }, { status: 404 })
  }
  if (result.status === 'rejected') {
    console.info(`${LOG} rejected reason=${result.reason}`)
    return NextResponse.json({ ok: false, status: result.status }, { status: 409 })
  }
  if (result.status === 'failed') {
    console.error(`${LOG} failed eventId=${eventId} reason=${result.reason}`)
    return NextResponse.json({ ok: false, status: result.status }, { status: 500 })
  }

  return NextResponse.json({
    ok: true,
    eventId: result.eventId,
    dispatchStatus: result.dispatchStatus,
  })
}
