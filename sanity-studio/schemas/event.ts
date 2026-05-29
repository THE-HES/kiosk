import {defineType, defineField} from 'sanity'

/**
 * Upcoming community event. Renders as a card on the Events page with a red
 * date chip + title + description.
 */
export default defineType({
  name: 'event',
  title: 'Event',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'dateLabel',
      title: 'Date label (display text)',
      description:
        'Free-form text shown in the red chip. e.g. "Sun, June 7, 2026" or "Sat, May 30, 2026 · 7 PM"',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'dateValue',
      title: 'Date (for sorting only)',
      description: 'Used to sort events chronologically. Not shown to visitors.',
      type: 'datetime',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'body',
      title: 'Description',
      description: '1–2 short sentences describing the event.',
      type: 'text',
      rows: 4,
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'order',
      title: 'Manual sort order (optional)',
      description: 'Override chronological order. Leave blank to sort by date.',
      type: 'number',
    }),
  ],
  orderings: [
    {
      title: 'By date (soonest first)',
      name: 'dateAsc',
      by: [{field: 'dateValue', direction: 'asc'}],
    },
    {
      title: 'Manual order',
      name: 'orderAsc',
      by: [{field: 'order', direction: 'asc'}],
    },
  ],
  preview: {
    select: {title: 'title', subtitle: 'dateLabel'},
  },
})
