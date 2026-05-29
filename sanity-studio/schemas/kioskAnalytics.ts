import {defineType, defineField} from 'sanity'

/**
 * Append-only event log. The kiosk fires one document of this type for every
 * search submitted (including chip taps). A background pipeline (outside this
 * Studio) reads these for trend analysis.
 *
 * These accumulate fast — run a periodic cleanup that deletes entries older
 * than e.g. 30 days.
 */
export default defineType({
  name: 'kioskAnalytics',
  title: 'Search Analytics',
  type: 'document',
  fields: [
    defineField({
      name: 'query',
      title: 'Query text',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'timestamp',
      title: 'Timestamp',
      type: 'datetime',
      validation: (Rule) => Rule.required(),
    }),
  ],
  orderings: [
    {
      title: 'Newest first',
      name: 'timestampDesc',
      by: [{field: 'timestamp', direction: 'desc'}],
    },
  ],
  preview: {
    select: {title: 'query', subtitle: 'timestamp'},
    prepare: ({title, subtitle}) => ({
      title,
      subtitle: subtitle ? new Date(subtitle).toLocaleString() : '',
    }),
  },
})
