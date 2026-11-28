import {defineArrayMember, defineField, defineType} from 'sanity'
import {validateImageRole} from '../../lib/ecotoneImageRoleValidation'

/**
 * Experience Detail page CMS objects.
 * Separate from legacy `experience.itinerary` (accordion tourism model) — do not merge.
 */

/** Controlled Portable Text for itinerary text blocks. */
const EXPERIENCE_DETAIL_TEXT_OF = [
  defineArrayMember({
    type: 'block',
    styles: [{title: 'Normal', value: 'normal'}],
    lists: [{title: 'Bullet', value: 'bullet'}],
    marks: {
      decorators: [
        {title: 'Bold', value: 'strong'},
        {title: 'Italic', value: 'em'},
      ],
      annotations: [
        {
          name: 'link',
          type: 'object',
          title: 'Link',
          fields: [
            defineField({
              name: 'href',
              title: 'URL',
              type: 'url',
              validation: (Rule) =>
                Rule.uri({
                  allowRelative: true,
                  scheme: ['http', 'https', 'mailto'],
                }),
            }),
          ],
        },
      ],
    },
  }),
]

function ptExcerpt(blocks) {
  if (!Array.isArray(blocks)) return ''
  const parts = []
  for (const b of blocks) {
    if (b?._type !== 'block' || !Array.isArray(b.children)) continue
    const t = b.children.map((c) => c?.text || '').join('')
    if (t.trim()) parts.push(t.trim())
    if (parts.join(' ').length > 80) break
  }
  const s = parts.join(' ')
  return s.length > 72 ? `${s.slice(0, 72)}…` : s
}

export const experienceDetailMediaImage = defineType({
  name: 'experienceDetailMediaImage',
  title: 'Detail media image',
  type: 'object',
  fields: [
    defineField({
      name: 'image',
      title: 'Image',
      type: 'image',
      options: {hotspot: true},
      description: 'Leave empty to keep a photography placeholder on the site.',
      validation: validateImageRole('editorial'),
    }),
    defineField({
      name: 'alt',
      title: 'Alt text',
      type: 'string',
      description: 'Required for accessibility when an image is set.',
      validation: (Rule) =>
        Rule.custom((alt, ctx) => {
          const parent = ctx.parent
          const hasImage = Boolean(parent?.image?.asset?._ref || parent?.image?.asset?._id)
          if (hasImage && !String(alt || '').trim()) {
            return 'Alt text is required when an image is uploaded.'
          }
          return true
        }),
    }),
    defineField({
      name: 'photographyBrief',
      title: 'Photography brief',
      type: 'text',
      rows: 2,
      description:
        'Authoring guidance for an empty slot only. Not shown once a real image is uploaded.',
    }),
  ],
  preview: {
    select: {alt: 'alt', brief: 'photographyBrief', media: 'image'},
    prepare: ({alt, brief, media}) => ({
      title: alt || brief?.split('\n')[0] || 'Image slot',
      subtitle: media ? 'Image set' : 'Placeholder',
      media,
    }),
  },
})

export const experienceDetailTextBlock = defineType({
  name: 'experienceDetailTextBlock',
  title: 'Text',
  type: 'object',
  fields: [
    defineField({
      name: 'body',
      title: 'Body',
      type: 'array',
      of: EXPERIENCE_DETAIL_TEXT_OF,
      description: 'Paragraphs, bold, italic, links, and bullet lists.',
    }),
  ],
  preview: {
    select: {body: 'body'},
    prepare: ({body}) => ({
      title: 'Text',
      subtitle: ptExcerpt(body) || 'Empty',
    }),
  },
})

export const experienceDetailMediaBlock = defineType({
  name: 'experienceDetailMediaBlock',
  title: 'Media',
  type: 'object',
  fields: [
    defineField({
      name: 'layout',
      title: 'Layout',
      type: 'string',
      options: {
        list: [
          {title: 'Single — one large frame', value: 'single'},
          {title: 'Grid — adapts to 1–3 images', value: 'grid'},
          {title: 'Carousel — one frame, multiple slides', value: 'carousel'},
        ],
        layout: 'radio',
      },
      initialValue: 'single',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'images',
      title: 'Images',
      type: 'array',
      of: [defineArrayMember({type: 'experienceDetailMediaImage'})],
      description:
        'Single: typically 1. Grid: 1 → one large; 2 → two equal; 3 → one large + two supporting (max 3). Carousel: 1–8. Empty slots keep photography briefs — only for items you add.',
      validation: (Rule) =>
        Rule.custom((images, ctx) => {
          const layout = ctx.parent?.layout
          const n = Array.isArray(images) ? images.length : 0
          if (layout === 'carousel' && n > 8) return 'Carousel supports at most 8 images.'
          if (layout === 'grid' && n > 3) {
            return 'Grid supports at most 3 images (1 large; 2 equal; or 1 large + 2 supporting). Use Carousel for more.'
          }
          if (layout === 'single' && n > 3) {
            return 'Single layout typically uses 1 image (extra images are ignored on the site).'
          }
          return true
        }),
    }),
  ],
  preview: {
    select: {layout: 'layout', images: 'images'},
    prepare: ({layout, images}) => {
      const n = Array.isArray(images) ? images.length : 0
      return {
        title: 'Media',
        subtitle: `${layout || 'single'} · ${n} image${n === 1 ? '' : 's'}`,
      }
    },
  },
})

export const experienceDetailCalloutBlock = defineType({
  name: 'experienceDetailCalloutBlock',
  title: 'Callout',
  type: 'object',
  fields: [
    defineField({
      name: 'variant',
      title: 'Variant',
      type: 'string',
      options: {
        list: [
          {title: 'Information', value: 'information'},
          {title: 'Important', value: 'important'},
          {title: 'Food', value: 'food'},
          {title: 'Lodge', value: 'lodge'},
          {title: 'Check-in', value: 'checkin'},
          {title: 'Included', value: 'included'},
        ],
        layout: 'radio',
      },
      initialValue: 'information',
      validation: (Rule) => Rule.required(),
      description: 'Controls visual treatment. Default label comes from the variant when Title is empty.',
    }),
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
      description: 'Optional heading on the callout. Leave empty to use the variant default (e.g. Lodge, Important).',
      validation: (Rule) => Rule.max(80),
    }),
    defineField({
      name: 'body',
      title: 'Body',
      type: 'text',
      rows: 4,
      validation: (Rule) => Rule.required(),
    }),
  ],
  preview: {
    select: {variant: 'variant', title: 'title', body: 'body'},
    prepare: ({variant, title, body}) => ({
      title: 'Callout',
      subtitle: [variant, title, body ? String(body).slice(0, 40) : '']
        .filter(Boolean)
        .join(' · '),
    }),
  },
})

/** Shared content block array — Text / Media / Callout (do not duplicate types). */
const EXPERIENCE_DETAIL_CONTENT_BLOCKS_OF = [
  defineArrayMember({type: 'experienceDetailTextBlock'}),
  defineArrayMember({type: 'experienceDetailMediaBlock'}),
  defineArrayMember({type: 'experienceDetailCalloutBlock'}),
]

/**
 * Overview narrative subsection — no activity type / travel metadata.
 * Uses the same contentBlocks system as Day activities.
 */
export const experienceDetailOverviewSubsection = defineType({
  name: 'experienceDetailOverviewSubsection',
  title: 'Overview subsection',
  type: 'object',
  fields: [
    defineField({
      name: 'eyebrow',
      title: 'Eyebrow (optional)',
      type: 'string',
      validation: (Rule) => Rule.max(40),
    }),
    defineField({
      name: 'title',
      title: 'Title (optional)',
      type: 'string',
      validation: (Rule) => Rule.max(120),
    }),
    defineField({
      name: 'contentBlocks',
      title: 'Content blocks',
      type: 'array',
      of: EXPERIENCE_DETAIL_CONTENT_BLOCKS_OF,
      description:
        'Add Text, Media, and Callout blocks in any order. Drag to reorder. Repeat types freely.',
    }),
  ],
  preview: {
    select: {
      title: 'title',
      eyebrow: 'eyebrow',
      blocks: 'contentBlocks',
    },
    prepare: ({title, eyebrow, blocks}) => {
      const n = Array.isArray(blocks) ? blocks.length : 0
      return {
        title: title || eyebrow || 'Overview subsection',
        subtitle: [eyebrow && title ? eyebrow : null, `${n} block${n === 1 ? '' : 's'}`]
          .filter(Boolean)
          .join(' · '),
      }
    },
  },
})

export const experienceDetailSubsection = defineType({
  name: 'experienceDetailSubsection',
  title: 'Subsection',
  type: 'object',
  fields: [
    defineField({
      name: 'activityType',
      title: 'Activity type',
      type: 'string',
      options: {
        list: [
          {title: 'Static — on-site activity', value: 'static'},
          {title: 'Movement — travel between places', value: 'movement'},
          {title: 'Editorial — narrative / note', value: 'editorial'},
        ],
        layout: 'radio',
      },
      initialValue: 'static',
      validation: (Rule) => Rule.required(),
      description:
        'Controls metadata fields (location, times, route). Also sets the default eyebrow when Eyebrow is left blank (Static → STATIC, Movement → MOVEMENT). Editorial has no default eyebrow.',
    }),
    defineField({
      name: 'customEyebrow',
      title: 'Eyebrow (optional)',
      type: 'string',
      description:
        'Overrides the activity-type default. Leave blank to use Static / Movement. For Editorial, leave blank for no eyebrow.',
      validation: (Rule) => Rule.max(40),
    }),
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
      validation: (Rule) => Rule.required().max(120),
    }),

    // --- Static details ---
    defineField({
      name: 'location',
      title: 'Location',
      type: 'string',
      hidden: ({parent}) => parent?.activityType !== 'static',
      validation: (Rule) => Rule.max(120),
    }),
    defineField({
      name: 'startTime',
      title: 'Start time',
      type: 'string',
      hidden: ({parent}) => parent?.activityType !== 'static',
      description: 'Free text (e.g. “10:30 hs”, “After breakfast”).',
      validation: (Rule) => Rule.max(60),
    }),
    defineField({
      name: 'staticDuration',
      title: 'Duration',
      type: 'string',
      hidden: ({parent}) => parent?.activityType !== 'static',
      validation: (Rule) => Rule.max(60),
    }),

    // --- Movement details ---
    defineField({
      name: 'origin',
      title: 'Origin',
      type: 'string',
      hidden: ({parent}) => parent?.activityType !== 'movement',
      validation: (Rule) => Rule.max(120),
    }),
    defineField({
      name: 'departureTime',
      title: 'Departure time',
      type: 'string',
      hidden: ({parent}) => parent?.activityType !== 'movement',
      validation: (Rule) => Rule.max(60),
    }),
    defineField({
      name: 'destination',
      title: 'Destination',
      type: 'string',
      hidden: ({parent}) => parent?.activityType !== 'movement',
      validation: (Rule) => Rule.max(120),
    }),
    defineField({
      name: 'arrivalTime',
      title: 'Arrival time',
      type: 'string',
      hidden: ({parent}) => parent?.activityType !== 'movement',
      validation: (Rule) => Rule.max(60),
    }),
    defineField({
      name: 'transportType',
      title: 'Transport type',
      type: 'string',
      hidden: ({parent}) => parent?.activityType !== 'movement',
      validation: (Rule) => Rule.max(80),
    }),
    defineField({
      name: 'movementDuration',
      title: 'Duration',
      type: 'string',
      hidden: ({parent}) => parent?.activityType !== 'movement',
      validation: (Rule) => Rule.max(60),
    }),

    defineField({
      name: 'contentBlocks',
      title: 'Content blocks',
      type: 'array',
      of: EXPERIENCE_DETAIL_CONTENT_BLOCKS_OF,
      description:
        'Add Text, Media, and Callout blocks in any order. Drag to reorder. Repeat types freely.',
    }),
  ],
  preview: {
    select: {
      title: 'title',
      activityType: 'activityType',
      customEyebrow: 'customEyebrow',
      blocks: 'contentBlocks',
    },
    prepare: ({title, activityType, customEyebrow, blocks}) => {
      const typeLabel =
        activityType === 'movement'
          ? 'Movement'
          : activityType === 'editorial'
            ? 'Editorial'
            : 'Static'
      const eyebrow = customEyebrow?.trim() || typeLabel
      const n = Array.isArray(blocks) ? blocks.length : 0
      return {
        title: title || 'Subsection',
        subtitle: `${eyebrow} · ${n} block${n === 1 ? '' : 's'}`,
      }
    },
  },
})

export const experienceDetailSection = defineType({
  name: 'experienceDetailSection',
  title: 'Detail section',
  type: 'object',
  fields: [
    defineField({
      name: 'sectionType',
      title: 'Section type',
      type: 'string',
      options: {
        list: [
          {title: 'Overview', value: 'overview'},
          {title: 'Day', value: 'day'},
        ],
        layout: 'radio',
      },
      initialValue: 'day',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'dayNumber',
      title: 'Day number',
      type: 'number',
      hidden: ({parent}) => parent?.sectionType !== 'day',
      validation: (Rule) =>
        Rule.custom((val, ctx) => {
          if (ctx.parent?.sectionType !== 'day') return true
          if (val == null || !Number.isFinite(val) || val < 1 || !Number.isInteger(val)) {
            return 'Day number is required (integer ≥ 1).'
          }
          return true
        }),
      description: 'The site shows “Day {N}” automatically from this number. No separate eyebrow field.',
    }),
    defineField({
      name: 'heroEyebrow',
      title: 'Hero eyebrow',
      type: 'string',
      hidden: ({parent}) => parent?.sectionType !== 'overview',
      description: 'Left-panel eyebrow for Overview (e.g. “Overview”). Leave blank to use “Overview”.',
      validation: (Rule) => Rule.max(40),
    }),
    defineField({
      name: 'heroTitle',
      title: 'Hero title',
      type: 'string',
      validation: (Rule) => Rule.required().max(120),
    }),
    defineField({
      name: 'heroText',
      title: 'Hero text / subtitle',
      type: 'text',
      rows: 3,
      description: 'Left-panel supporting line (atmosphere, short intro).',
    }),
    defineField({
      name: 'heroImage',
      title: 'Hero image',
      type: 'image',
      options: {hotspot: true},
      validation: validateImageRole('detailPanel'),
    }),
    defineField({
      name: 'heroImageAlt',
      title: 'Hero image alt',
      type: 'string',
      validation: (Rule) => Rule.max(200),
    }),
    defineField({
      name: 'heroPhotographyBrief',
      title: 'Hero photography brief',
      type: 'text',
      rows: 2,
      description: 'Shown only while the hero image slot is empty.',
    }),
    defineField({
      name: 'overviewSubsections',
      title: 'Subsections',
      type: 'array',
      hidden: ({parent}) => parent?.sectionType !== 'overview',
      of: [defineArrayMember({type: 'experienceDetailOverviewSubsection'})],
      description: 'Narrative Overview blocks — eyebrow, title, and content blocks. No activity type.',
    }),
    defineField({
      name: 'subsections',
      title: 'Subsections',
      type: 'array',
      hidden: ({parent}) => parent?.sectionType !== 'day',
      of: [defineArrayMember({type: 'experienceDetailSubsection'})],
      description: 'Day activities — Static / Movement / Editorial with optional metadata and content blocks.',
    }),
  ],
  preview: {
    select: {
      sectionType: 'sectionType',
      dayNumber: 'dayNumber',
      heroTitle: 'heroTitle',
      media: 'heroImage',
    },
    prepare: ({sectionType, dayNumber, heroTitle, media}) => ({
      title:
        sectionType === 'overview'
          ? `Overview — ${heroTitle || 'Untitled'}`
          : `Day ${dayNumber ?? '?'} — ${heroTitle || 'Untitled'}`,
      subtitle: sectionType === 'overview' ? 'Overview' : 'Day section',
      media,
    }),
  },
})
