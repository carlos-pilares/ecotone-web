import {apiVersion} from '../env'

/**
 * Ensures only one `experienceDetailPage` references a given Experience.
 * Excludes the current document’s draft + published twin ids.
 */
export async function isExperienceDetailPageExperienceUnique(experienceRef, context) {
  const refId =
    typeof experienceRef === 'string'
      ? experienceRef.trim()
      : experienceRef?._ref?.trim()
  if (!refId) return true

  const {document, getClient} = context
  const docId = document?._id
  if (!docId) return true

  const client = getClient({apiVersion})
  const baseId = docId.replace(/^drafts\./, '')
  const excludeIds = [`drafts.${baseId}`, baseId]

  const count = await client.fetch(
    `count(*[
      _type == "experienceDetailPage" &&
      experience._ref == $refId &&
      !(_id in $excludeIds)
    ])`,
    {refId, excludeIds},
  )
  return count === 0
}
