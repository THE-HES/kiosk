import {defineType, defineField} from 'sanity'

const DAYS = [
  {title: 'Monday', value: 'mon'},
  {title: 'Tuesday', value: 'tue'},
  {title: 'Wednesday', value: 'wed'},
  {title: 'Thursday', value: 'thu'},
  {title: 'Friday', value: 'fri'},
  {title: 'Saturday', value: 'sat'},
  {title: 'Sunday', value: 'sun'},
]

/**
 * One row in the daily Calendar page. Time + event + room.
 * Optionally scope to specific weekdays — leave blank to show every day.
 */
export default defineType({
  name: 'calendarEntry',
  title: 'Calendar Entry',
  type: 'document',
  fields: [
    defineField({
      name: 'time',
      title: 'Time',
      description: 'e.g. "9:30 AM – 2:00 PM" or "10:00 AM – 11:00 AM"',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'event',
      title: 'Event name',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'room',
      title: 'Room / Location',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'daysOfWeek',
      title: 'Days of week (optional)',
      description:
        'Tick the days this entry should appear on the kiosk. Leave all unticked to show every day.',
      type: 'array',
      of: [{type: 'string'}],
      options: {list: DAYS, layout: 'grid'},
    }),
    defineField({
      name: 'order',
      title: 'Sort order',
      description: 'Lower numbers appear higher in the day. Defaults to 100.',
      type: 'number',
      initialValue: 100,
    }),
  ],
  orderings: [
    {title: 'By order then time', name: 'orderAsc', by: [{field: 'order', direction: 'asc'}]},
  ],
  preview: {
    select: {title: 'event', subtitle: 'time', room: 'room'},
    prepare: ({title, subtitle, room}) => ({title, subtitle: `${subtitle} · ${room}`}),
  },
})
