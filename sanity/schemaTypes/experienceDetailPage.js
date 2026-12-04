import {defineArrayMember, defineField, defineType} from 'sanity'
import {isExperienceDetailPageExperienceUnique} from '../lib/isExperienceDetailPageExperienceUnique'
import {validateImageRole} from '../lib/ecotoneImageRoleValidation'

const INHERIT =
  'Leave empty to inherit from the Mother Experience.'

/**
 * Experience Detail Page — editorial composition for `/experiences/[slug]/detail`.
 * Canonical product data lives on Content library → Experiences.
 * Optional Hero / presentation overrides inherit when empty.
 */
export const experienceDetailPage = defineType({
  name: 'experienceDetailPage',
  title: 'Experience Detail Page',
  type: 'document',
  description:
    'Detailed itinerary page composition. Link one mother Experience (required). Public URL uses that Experience’s slug: /experiences/{slug}/detail.',
  groups: [
    {name: 'general', title: 'General', default: true},
    {name: 'hero', title: 'Hero / presentation'},
    {name: 'sections', title: 'Detail sections'},
  ],
  fields: [
    defineField({
      name: 'internalTitle',
      title: 'Internal title (Studio only)',
      type: 'string',
      group: 'general',
      description: 'For the Studio list. Not shown as the public H1.',
      validation: (Rule) => Rule.required().max(120),
    }),
    defineField({
      name: 'experience',
      title: 'Mother Experience',
      type: 'reference',
      to: [{type: 'experience'}],
      group: 'general',
      options: {disableNew: true},
      description:
        'Canonical product from Content library → Experiences. One Detail Page per Experience. Public route uses this Experience’s slug.',
      validation: (Rule) =>
        Rule.required().custom(async (value, context) => {
          if (!value?._ref) return 'Link a mother Experience.'
          const unique = await isExperienceDetailPageExperienceUnique(value, context)
          return unique
            ? true
            : 'Another Experience Detail Page already links this Experience. Only one Detail Page is allowed per Experience.'
        }),
    }),

    // ── Hero / presentation (optional overrides) ─────────────────────
    defineField({
      name: 'heroBadgesOverride',
      title: 'Hero badges override',
      type: 'array',
      group: 'hero',
      of: [defineArrayMember({type: 'string'})],
      description: `${INHERIT} Replaces the inherited program / route badge pills when set.`,
      validation: (Rule) => Rule.max(4),
    }),
    defineField({
      name: 'heroTitleOverride',
      title: 'Hero title override',
      type: 'string',
      group: 'hero',
      description: `${INHERIT} Overrides the H1 (defaults to the Mother Experience name).`,
      validation: (Rule) => Rule.max(120),
    }),
    defineField({
      name: 'durationDisplayOverride',
      title: 'Duration display override',
      type: 'string',
      group: 'hero',
      description: `${INHERIT} Overrides the duration line under the title (e.g. “5D · 4N”).`,
      validation: (Rule) => Rule.max(40),
    }),
    defineField({
      name: 'heroSubtitleOverride',
      title: 'Hero subtitle override',
      type: 'string',
      group: 'hero',
      description: `${INHERIT} Overrides the subheading under the duration (default: “Your journey, day by day”).`,
      validation: (Rule) => Rule.max(120),
    }),
    defineField({
      name: 'heroBodyOverride',
      title: 'Hero body override',
      type: 'text',
      group: 'hero',
      rows: 4,
      description: `${INHERIT} Overrides the intro paragraph (defaults to the Mother Experience short description).`,
      validation: (Rule) => Rule.max(600),
    }),
    defineField({
      name: 'heroImageOverride',
      title: 'Hero image override',
      type: 'image',
      group: 'hero',
      options: {hotspot: true},
      description: `${INHERIT} Overrides the Detail hero image (defaults to the Mother Experience main image).`,
      validation: validateImageRole('hero'),
    }),
    defineField({
      name: 'heroImageAltOverride',
      title: 'Hero image alt override',
      type: 'string',
      group: 'hero',
      description: `${INHERIT} Alt text when a hero image override is set.`,
      validation: (Rule) => Rule.max(200),
    }),
    defineField({
      name: 'priceDisplayOverride',
      title: 'Price display override',
      type: 'string',
      group: 'hero',
      description: `${INHERIT} Overrides the sticky-nav price amount (e.g. “USD 2,380”).`,
      validation: (Rule) => Rule.max(40),
    }),
    defineField({
      name: 'ctaLabelOverride',
      title: 'CTA label override',
      type: 'string',
      group: 'hero',
      description: `${INHERIT} Overrides the primary hero CTA label (default: “See Availability”).`,
      validation: (Rule) => Rule.max(60),
    }),
    defineField({
      name: 'ctaSmartLinkOverride',
      title: 'CTA destination override',
      type: 'smartLink',
      group: 'hero',
      options: {relaxTargetValidation: true},
      description: `${INHERIT} Overrides the primary hero CTA destination. Uses the shared smartLink selector (booking, page, external, etc.).`,
    }),

    defineField({
      name: 'detailSections',
      title: 'Detail sections',
      type: 'array',
      group: 'sections',
      description:
        'Overview + Day chapters with ordered Text / Media / Callout blocks. Drag to reorder.',
      of: [{type: 'experienceDetailSection'}],
    }),
  ],
  preview: {
    select: {
      internalTitle: 'internalTitle',
      experienceName: 'experience.name',
      duration: 'experience.duration',
      sectionCount: 'detailSections',
    },
    prepare({internalTitle, experienceName, duration, sectionCount}) {
      const n = Array.isArray(sectionCount) ? sectionCount.length : 0
      const mother = experienceName || 'No Experience linked'
      const sectionLabel = n ? `${n} section${n === 1 ? '' : 's'}` : null
      return {
        title: mother,
        subtitle: [internalTitle, duration, sectionLabel].filter(Boolean).join(' · '),
      }
    },
  },
})
