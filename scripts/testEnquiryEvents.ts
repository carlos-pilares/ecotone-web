/**
 * Enquiry event outbox checks against an in-memory Sheets fake.
 * Run: npx tsx scripts/testEnquiryEvents.ts
 */
import assert from 'node:assert/strict'

import {
  ENQUIRY_CREATED_EVENT_TYPE,
  ENQUIRY_EVENT_HEADERS,
  acknowledgeEnquiryEvent,
  acknowledgeEnquiryEventSafely,
  buildEnquiryCreatedEvent,
  canTriggerCrmProcessing,
  enquiryCreatedEventToRow,
  evaluateCrmProcessingReadiness,
  recoverMissingEnquiryCreatedEvents,
  recoverMissingEnquiryCreatedEventsSafely,
  refreshCrmMirrorStatus,
  registerEnquiryCreatedEvent,
  registerEnquiryCreatedSafely,
  resolveEnquiryEventConfig,
  stableEnquiryEventId,
  type EnquiryEventEnv,
  type EnquiryEventSheetApi,
} from '../lib/enquiryEvents'
import type { EnquiryPayload } from '../lib/enquiryPayload'
import { normalizeEnquiryToLead } from '../lib/normalizedLead'

const TS = '2026-12-22T09:00:00.000Z'
const GO_LIVE = '2026-12-22T08:00:00.000Z'
const HISTORICAL = '2026-12-21T09:00:00.000Z'
const ENABLED_ENV: EnquiryEventEnv = {
  ENQUIRY_EVENTS_ENABLED: 'true',
  GOOGLE_SPREADSHEET_ID: 'fake-spreadsheet',
  ENQUIRY_EVENTS_SHEET_TAB: 'Enquiry_Events',
  ENQUIRY_EVENTS_GO_LIVE_AT: GO_LIVE,
  CRM_SPREADSHEET_ID: 'fake-spreadsheet',
  CRM_SHEET_TAB: 'Raw_Enquiries',
}

function planPayload(email = 'ada@example.com'): EnquiryPayload {
  return {
    kind: 'plan_journey',
    fullName: 'Ada Lovelace',
    travellerType: 'couple',
    travellerTypeTitle: 'Couple',
    season: 'dry',
    seasonLine: 'Dry season',
    partySize: 2,
    contactChannel: 'email',
    email,
    emailMessage: 'Hello',
    pageUrl: 'https://www.ecotone.eco/',
  }
}

class FakeSheets implements EnquiryEventSheetApi {
  titles = ['Sheet 1', 'Raw_Leads', 'Raw_Enquiries']
  delayMs = 0
  failOn: 'getValues' | 'appendValues' | 'updateValues' | null = null
  tabs: Record<string, string[][]> = {
    'Sheet 1': [['Submitted At']],
    Raw_Leads: [[
      'DATE & TIME',
      'LEAD ID',
      'TYPE OF LEAD',
      'ACQUISITION CHANNEL',
      'CONVERSATION CHANNEL',
      'CAMPAIGN NAME',
      'EXPERIENCE NAME',
      'LANDING PAGE',
      'FULL NAME',
      'FIRST NAME',
      'EMAIL',
      'PHONE NUMBER',
      'TRAVELLER TYPE',
      'SEASON PERIOD',
      'TRAVEL DATE',
      'PARTY SIZE',
      'DURATION',
      'PRICE',
      'MESSAGE / NOTE',
      'RAW PAYLOAD',
    ]],
    Raw_Enquiries: [['enquiry_id']],
  }

  private tabFromRange(range: string): string {
    const bang = range.indexOf('!')
    const raw = bang === -1 ? range : range.slice(0, bang)
    return raw.replace(/^'/, '').replace(/'$/, '').replace(/''/g, "'")
  }

  private async gate(op: 'getValues' | 'appendValues' | 'updateValues') {
    if (this.delayMs > 0) {
      await new Promise((resolve) => setTimeout(resolve, this.delayMs))
    }
    if (this.failOn === op) {
      throw new Error(`simulated_${op}_failure`)
    }
  }

  async getSpreadsheetTitles(): Promise<string[]> {
    return [...this.titles]
  }

  async addSheet(_spreadsheetId: string, title: string): Promise<void> {
    if (!this.titles.includes(title)) this.titles.push(title)
    if (!this.tabs[title]) this.tabs[title] = []
  }

  async getValues(_spreadsheetId: string, range: string): Promise<string[][]> {
    await this.gate('getValues')
    const tab = this.tabFromRange(range)
    return (this.tabs[tab] ?? []).map((row) => [...row])
  }

  async updateValues(_spreadsheetId: string, range: string, values: string[][]): Promise<void> {
    await this.gate('updateValues')
    const tab = this.tabFromRange(range)
    const rows = this.tabs[tab] ?? (this.tabs[tab] = [])
    const match = range.match(/![A-Z]+(\d+)/)
    const start = match ? Number(match[1]) - 1 : 0
    values.forEach((value, index) => {
      rows[start + index] = [...value]
    })
  }

  async appendValues(_spreadsheetId: string, range: string, values: string[][]): Promise<void> {
    await this.gate('appendValues')
    const tab = this.tabFromRange(range)
    const rows = this.tabs[tab] ?? (this.tabs[tab] = [])
    for (const value of values) rows.push([...value])
  }
}

function seedLead(
  sheets: FakeSheets,
  leadId: string,
  email: string,
  payload: EnquiryPayload,
  dateTimeIso = TS,
) {
  const lead = normalizeEnquiryToLead(payload, { dateTimeIso, leadId })
  sheets.tabs.Raw_Leads!.push([
    lead.dateTimeIso,
    lead.leadId,
    lead.typeOfLead,
    lead.acquisitionChannel,
    lead.conversationChannel,
    lead.campaignName,
    lead.experienceName,
    lead.landingPage,
    lead.fullName,
    lead.firstName,
    lead.email,
    lead.phoneNumber,
    lead.travellerType,
    lead.seasonPeriod,
    lead.travelDate,
    lead.partySize,
    lead.duration,
    lead.price,
    lead.messageNote,
    lead.rawPayload,
  ])
  return lead
}

function canonicalRows(sheets: FakeSheets, eventId: string) {
  return (sheets.tabs.Enquiry_Events ?? [])
    .slice(1)
    .filter((row) => (row[0] ?? '') === eventId && (row[13] ?? '') !== 'duplicate')
}

async function run() {
  assert.equal(stableEnquiryEventId('ECO-261222-ABCD'), 'enquiry.created:ECO-261222-ABCD')
  assert.equal(
    stableEnquiryEventId('ECO-261222-ABCD', ENQUIRY_CREATED_EVENT_TYPE),
    'enquiry.created:ECO-261222-ABCD',
  )
  console.log('ok - stable event ID is enquiry type plus enquiry ID')

  const disabled = resolveEnquiryEventConfig({})
  assert.equal(disabled.enabled, false)
  const enabled = resolveEnquiryEventConfig(ENABLED_ENV)
  assert.equal(enabled.enabled, true)
  if (enabled.enabled) {
    assert.equal(enabled.destinationsEnabled, false)
    assert.equal(enabled.goLiveAt, new Date(GO_LIVE).toISOString())
  }
  const listedWithoutUrl = resolveEnquiryEventConfig({
    ...ENABLED_ENV,
    ENQUIRY_EVENT_DESTINATIONS: 'make_crm_v3',
  })
  assert.equal(listedWithoutUrl.enabled, true)
  if (listedWithoutUrl.enabled) assert.equal(listedWithoutUrl.destinationsEnabled, false)
  console.log('ok - events stay opt-in and destinations stay disabled without URLs')

  const payload = planPayload()
  const lead = normalizeEnquiryToLead(payload, { dateTimeIso: TS, leadId: 'ECO-261222-TEST' })
  const event = buildEnquiryCreatedEvent({ payload, lead })
  const serialized = JSON.stringify(event)
  assert.equal(event.id, 'enquiry.created:ECO-261222-TEST')
  assert.equal(event.data.isSynthetic, true)
  assert.equal(serialized.includes('ada@example.com'), false)
  assert.equal(serialized.includes('Ada Lovelace'), false)
  assert.equal(serialized.includes('Hello'), false)
  console.log('ok - event schema is versioned metadata without personal data')

  const row = enquiryCreatedEventToRow(event, { destinationsEnabled: false, nowIso: TS })
  assert.equal(row.length, ENQUIRY_EVENT_HEADERS.length)
  assert.equal(row[13], 'registered')
  assert.equal(row[14], 'disabled')
  assert.equal(row[19], 'pending')
  console.log('ok - registered rows keep dispatch disabled in Phase A')

  const sheets = new FakeSheets()
  const first = await registerEnquiryCreatedEvent({
    payload,
    lead,
    env: ENABLED_ENV,
    sheets,
    nowIso: TS,
  })
  assert.deepEqual(first, { status: 'registered', eventId: event.id })
  const second = await registerEnquiryCreatedEvent({
    payload,
    lead,
    env: ENABLED_ENV,
    sheets,
    nowIso: TS,
  })
  assert.deepEqual(second, { status: 'duplicate', eventId: event.id })
  const eventRows = sheets.tabs.Enquiry_Events ?? []
  assert.equal(eventRows.length, 2)
  console.log('ok - registration is idempotent on the stable event ID')

  const skipped = await registerEnquiryCreatedEvent({
    payload,
    lead,
    env: {},
    sheets,
  })
  assert.deepEqual(skipped, { status: 'skipped', reason: 'not_enabled' })
  console.log('ok - disabled flag leaves the outbox untouched')

  const missingGoLive = await recoverMissingEnquiryCreatedEvents({
    env: {
      ENQUIRY_EVENTS_ENABLED: 'true',
      GOOGLE_SPREADSHEET_ID: 'fake-spreadsheet',
    },
    sheets: new FakeSheets(),
    nowIso: TS,
  })
  assert.deepEqual(missingGoLive, { status: 'skipped', reason: 'missing_go_live' })
  console.log('ok - recovery fails closed without a go-live timestamp')

  const recoverySheets = new FakeSheets()
  seedLead(recoverySheets, 'ECO-261221-HIST', 'old@example.com', planPayload('old@example.com'), HISTORICAL)
  seedLead(recoverySheets, 'ECO-261222-AAAA', 'one@example.com', planPayload('one@example.com'))
  seedLead(recoverySheets, 'ECO-261222-BBBB', 'person@company.com', planPayload('person@company.com'))
  const recovered = await recoverMissingEnquiryCreatedEvents({
    env: ENABLED_ENV,
    sheets: recoverySheets,
    nowIso: TS,
  })
  assert.equal(recovered.status, 'recovered')
  if (recovered.status === 'recovered') {
    assert.equal(recovered.registered, 2)
    assert.equal(recovered.scanned, 2)
  }
  const recoveredAgain = await recoverMissingEnquiryCreatedEvents({
    env: ENABLED_ENV,
    sheets: recoverySheets,
    nowIso: TS,
  })
  assert.equal(recoveredAgain.status, 'recovered')
  if (recoveredAgain.status === 'recovered') {
    assert.equal(recoveredAgain.registered, 0)
  }
  const recoveredIds = (recoverySheets.tabs.Enquiry_Events ?? []).slice(1).map((item) => item[0])
  assert.deepEqual(recoveredIds.sort(), [
    'enquiry.created:ECO-261222-AAAA',
    'enquiry.created:ECO-261222-BBBB',
  ])
  assert.equal(recoveredIds.includes('enquiry.created:ECO-261221-HIST'), false)
  console.log('ok - recovery rebuilds post-go-live events and skips historical leads')

  const raceSheets = new FakeSheets()
  raceSheets.delayMs = 15
  const raceLead = seedLead(raceSheets, 'ECO-261222-RACE', 'race@example.com', planPayload('race@example.com'))
  const racePayload = planPayload('race@example.com')
  const [raceRegister, raceRecover] = await Promise.all([
    registerEnquiryCreatedEvent({
      payload: racePayload,
      lead: raceLead,
      env: ENABLED_ENV,
      sheets: raceSheets,
      nowIso: TS,
    }),
    recoverMissingEnquiryCreatedEvents({
      env: ENABLED_ENV,
      sheets: raceSheets,
      nowIso: TS,
    }),
  ])
  assert.equal(raceRegister.status === 'registered' || raceRegister.status === 'duplicate', true)
  assert.equal(raceRecover.status, 'recovered')
  assert.equal(canonicalRows(raceSheets, 'enquiry.created:ECO-261222-RACE').length, 1)
  console.log('ok - simultaneous registration and recovery keep a single canonical event')

  const duplicateSheets = new FakeSheets()
  await registerEnquiryCreatedEvent({ payload, lead, env: ENABLED_ENV, sheets: duplicateSheets, nowIso: TS })
  duplicateSheets.tabs.Enquiry_Events!.push([
    ...(duplicateSheets.tabs.Enquiry_Events![1] ?? []),
  ])
  const collapsed = await registerEnquiryCreatedEvent({
    payload,
    lead,
    env: ENABLED_ENV,
    sheets: duplicateSheets,
    nowIso: TS,
  })
  assert.equal(collapsed.status, 'duplicate')
  assert.equal(canonicalRows(duplicateSheets, event.id).length, 1)
  assert.equal(
    (duplicateSheets.tabs.Enquiry_Events ?? []).slice(1).filter((item) => item[13] === 'duplicate').length,
    1,
  )
  console.log('ok - extra rows for the same event ID are marked duplicate')

  const crmSheets = new FakeSheets()
  await registerEnquiryCreatedEvent({ payload, lead, env: ENABLED_ENV, sheets: crmSheets, nowIso: TS })
  const pending = await evaluateCrmProcessingReadiness({
    enquiryId: lead.leadId,
    env: ENABLED_ENV,
    sheets: crmSheets,
    nowIso: TS,
  })
  assert.equal(pending.crmMirrorStatus, 'pending')
  assert.equal(pending.canTrigger, false)
  assert.equal(pending.reason, 'crm_mirror_not_ready')
  crmSheets.tabs.Raw_Enquiries!.push([lead.leadId])
  const readyButDisabled = await evaluateCrmProcessingReadiness({
    enquiryId: lead.leadId,
    env: ENABLED_ENV,
    sheets: crmSheets,
    nowIso: TS,
  })
  assert.equal(readyButDisabled.crmMirrorStatus, 'ready')
  assert.equal(readyButDisabled.canTrigger, false)
  assert.equal(readyButDisabled.reason, 'destinations_disabled')
  assert.equal(canTriggerCrmProcessing({ destinationsEnabled: false, crmMirrorStatus: 'ready' }), false)
  assert.equal(canTriggerCrmProcessing({ destinationsEnabled: true, crmMirrorStatus: 'pending' }), false)
  assert.equal(canTriggerCrmProcessing({ destinationsEnabled: true, crmMirrorStatus: 'ready' }), true)
  const mirrored = await refreshCrmMirrorStatus({
    enquiryId: lead.leadId,
    env: ENABLED_ENV,
    sheets: crmSheets,
    nowIso: TS,
  })
  assert.equal(mirrored, 'ready')
  assert.equal((crmSheets.tabs.Enquiry_Events ?? [])[1]?.[19], 'ready')
  console.log('ok - CRM processing stays blocked until the mirror row is ready')

  const ackSheets = new FakeSheets()
  await registerEnquiryCreatedEvent({ payload, lead, env: ENABLED_ENV, sheets: ackSheets, nowIso: TS })
  const accepted = await acknowledgeEnquiryEvent({
    eventId: event.id,
    destination: 'make_crm_v3',
    status: 'accepted',
    env: ENABLED_ENV,
    sheets: ackSheets,
    nowIso: TS,
  })
  assert.equal(accepted.status, 'updated')
  if (accepted.status === 'updated') assert.equal(accepted.dispatchStatus, 'accepted')
  const processed = await acknowledgeEnquiryEvent({
    eventId: event.id,
    destination: 'make_crm_v3',
    status: 'processed',
    env: ENABLED_ENV,
    sheets: ackSheets,
    nowIso: TS,
  })
  assert.equal(processed.status, 'updated')
  if (processed.status === 'updated') assert.equal(processed.dispatchStatus, 'processed')
  const staleAccept = await acknowledgeEnquiryEvent({
    eventId: event.id,
    destination: 'make_crm_v3',
    status: 'accepted',
    env: ENABLED_ENV,
    sheets: ackSheets,
    nowIso: TS,
  })
  assert.equal(staleAccept.status, 'updated')
  if (staleAccept.status === 'updated') assert.equal(staleAccept.dispatchStatus, 'processed')
  console.log('ok - webhook acceptance is distinct from downstream processed confirmation')

  const failRecoverSheets = new FakeSheets()
  failRecoverSheets.failOn = 'getValues'
  const recoverFailed = await recoverMissingEnquiryCreatedEventsSafely({
    env: ENABLED_ENV,
    sheets: failRecoverSheets,
    nowIso: TS,
  })
  assert.equal(recoverFailed.status, 'failed')
  console.log('ok - recovery reports failure without throwing')

  const timeoutSheets = new FakeSheets()
  timeoutSheets.delayMs = 40
  seedLead(timeoutSheets, 'ECO-261222-SLOW', 'slow@example.com', planPayload('slow@example.com'))
  const recoverTimeout = await recoverMissingEnquiryCreatedEventsSafely({
    env: ENABLED_ENV,
    sheets: timeoutSheets,
    nowIso: TS,
    timeoutMs: 10,
  })
  assert.equal(recoverTimeout.status, 'timeout')
  console.log('ok - recovery timeout is isolated from the enquiry response path')

  const failAckSheets = new FakeSheets()
  await registerEnquiryCreatedEvent({ payload, lead, env: ENABLED_ENV, sheets: failAckSheets, nowIso: TS })
  failAckSheets.failOn = 'updateValues'
  const ackFailed = await acknowledgeEnquiryEventSafely({
    eventId: event.id,
    destination: 'make_crm_v3',
    status: 'accepted',
    env: ENABLED_ENV,
    sheets: failAckSheets,
    nowIso: TS,
  })
  assert.equal(ackFailed.status, 'failed')
  const ackTimeoutSheets = new FakeSheets()
  await registerEnquiryCreatedEvent({ payload, lead, env: ENABLED_ENV, sheets: ackTimeoutSheets, nowIso: TS })
  ackTimeoutSheets.delayMs = 40
  const ackTimeout = await acknowledgeEnquiryEventSafely({
    eventId: event.id,
    destination: 'make_crm_v3',
    status: 'processed',
    env: ENABLED_ENV,
    sheets: ackTimeoutSheets,
    nowIso: TS,
    timeoutMs: 10,
  })
  assert.equal(ackTimeout.status, 'failed')
  console.log('ok - acknowledgement failures and timeouts leave a retryable outbox row')

  const failRegisterSheets = new FakeSheets()
  failRegisterSheets.failOn = 'appendValues'
  const registerFailed = await registerEnquiryCreatedSafely({
    payload,
    lead,
    env: ENABLED_ENV,
    sheets: failRegisterSheets,
    nowIso: TS,
  })
  assert.equal(registerFailed.status, 'failed')
  console.log('ok - registration failure is captured and does not throw')

  console.log('enquiry event checks passed')
}

run().catch((error) => {
  console.error(error)
  process.exit(1)
})
