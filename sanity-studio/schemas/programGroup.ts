import {defineType, defineField} from 'sanity'

/** Icon names that the kiosk's <Icon> component can render (see chrome.jsx) */
const ICON_OPTIONS = [
  {title: 'Baby (Early Childhood)', value: 'baby'},
  {title: 'Backpack (Youth/Teen)', value: 'backpack'},
  {title: 'Wave (Aquatics/Fitness)', value: 'wave'},
  {title: 'Heart (Care/Support)', value: 'heart'},
  {title: 'Users (Family/Community)', value: 'users'},
  {title: 'Calendar', value: 'calendar'},
  {title: 'Sparkle (Special)', value: 'sparkle'},
]

/** Brand-approved icon background colors */
const ICON_BG_OPTIONS = [
  {title: 'Yellow', value: '#F5C400'},
  {title: 'Red', value: '#E8363A'},
  {title: 'Green', value: '#2AAB47'},
  {title: 'Orange', value: '#F26522'},
  {title: 'Sky Blue', value: '#5BC0F8'},
]

export default defineType({
  name: 'programGroup',
  title: 'Program Group',
  type: 'document',
  description:
    'One accordion row on the Programs page. Each group holds 1+ items (programs).',
  fields: [
    defineField({
      name: 'title',
      title: 'Group title',
      description: 'e.g. "Early Childhood" or "Youth & Teen Programs"',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'icon',
      title: 'Icon',
      type: 'string',
      options: {list: ICON_OPTIONS, layout: 'dropdown'},
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'iconBg',
      title: 'Icon background color',
      type: 'string',
      options: {list: ICON_BG_OPTIONS, layout: 'dropdown'},
      initialValue: '#F5C400',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'order',
      title: 'Sort order',
      description: 'Lower numbers appear first. 10, 20, 30… leaves room to insert later.',
      type: 'number',
      initialValue: 10,
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'items',
      title: 'Items (programs in this group)',
      type: 'array',
      of: [{type: 'programItem'}],
      validation: (Rule) => Rule.required().min(1),
    }),
  ],
  orderings: [
    {
      title: 'Custom order',
      name: 'orderAsc',
      by: [{field: 'order', direction: 'asc'}],
    },
  ],
  preview: {
    select: {title: 'title', count: 'items.length', order: 'order'},
    prepare: ({title, count, order}) => ({
      title,
      subtitle: `${count ?? 0} item${count === 1 ? '' : 's'} · order ${order ?? '?'}`,
    }),
  },
})
