import {defineType, defineField} from 'sanity'

/** Same icon/color options as programGroup — kept separate so each schema is self-contained */
const ICON_OPTIONS = [
  {title: 'Heart (Care/Support)', value: 'heart'},
  {title: 'Users (Family/Community)', value: 'users'},
  {title: 'Baby (Early Childhood)', value: 'baby'},
  {title: 'Backpack (Youth/Teen)', value: 'backpack'},
  {title: 'Wave (Aquatics/Fitness)', value: 'wave'},
  {title: 'Calendar', value: 'calendar'},
  {title: 'Sparkle (Special)', value: 'sparkle'},
]

const ICON_BG_OPTIONS = [
  {title: 'Yellow', value: '#F5C400'},
  {title: 'Red', value: '#E8363A'},
  {title: 'Green', value: '#2AAB47'},
  {title: 'Orange', value: '#F26522'},
  {title: 'Sky Blue', value: '#5BC0F8'},
]

export default defineType({
  name: 'serviceGroup',
  title: 'Service Group',
  type: 'document',
  description:
    'One accordion row on the Services page. Each group holds 1+ items (services).',
  fields: [
    defineField({
      name: 'title',
      title: 'Group title',
      description: 'e.g. "Basic Needs, Health & Community Support"',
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
      initialValue: '#F26522',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'order',
      title: 'Sort order',
      type: 'number',
      initialValue: 10,
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'items',
      title: 'Items (services in this group)',
      type: 'array',
      // Reuses the same inline object as programGroup — label + description
      of: [{type: 'programItem'}],
      validation: (Rule) => Rule.required().min(1),
    }),
  ],
  orderings: [
    {title: 'Custom order', name: 'orderAsc', by: [{field: 'order', direction: 'asc'}]},
  ],
  preview: {
    select: {title: 'title', count: 'items.length', order: 'order'},
    prepare: ({title, count, order}) => ({
      title,
      subtitle: `${count ?? 0} item${count === 1 ? '' : 's'} · order ${order ?? '?'}`,
    }),
  },
})
