/**
 * @deprecated Direct Sheets append/insertDimension CRM writes were replaced by the
 * LockService ingest service. Use:
 *   npx tsx --env-file=.env.crm-ingest.local scripts/testCrmIngestServiceLive.ts
 * and Preview POST /api/crm-ingest-selftest
 */
console.error(
  'Deprecated: CRM writes no longer use direct Sheets append. Run scripts/testCrmIngestServiceLive.ts instead.',
)
process.exit(2)
