import {defineType, defineField} from 'sanity'

/**
 * Inline object inside a programGroup or serviceGroup's items[] array.
 * One row inside the expanded accordion.
 */
export default defineType({
  name: 'programItem',
  title: 'Program / Service Item',
  type: 'object',
  fields: [
    defineField({
      name: 'label',
      title: 'Label (bold)',
      description: 'The short name, e.g. "Summer Camp" or "Food Pantry"',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'text',
      title: 'Description',
      description: '1–2 sentences. Appears in regular weight under the label.',
      type: 'text',
      rows: 3,
      validation: (Rule) => Rule.required(),
    }),
  ],
  preview: {
    select: {title: 'label', subtitle: 'text'},
  },
})
