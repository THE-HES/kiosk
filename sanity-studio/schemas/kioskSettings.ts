import {defineType, defineField} from 'sanity'

/**
 * Singleton: a single document with _id "global" holds kiosk-wide settings —
 * welcome copy + help contact info.
 *
 * The desk structure (see ../structure.ts) routes editors directly to this
 * one document so they never see a list view.
 */
export default defineType({
  name: 'kioskSettings',
  title: 'Kiosk Settings',
  type: 'document',
  // Treat as singleton — no one should be creating multiples
  // (The desk structure also hides the "create new" button for this type.)
  fields: [
    defineField({
      name: 'welcomeHeading',
      title: 'Welcome heading',
      description: 'Bold first line of the hero. e.g. "Welcome to the H.E.S."',
      type: 'string',
      initialValue: 'Welcome to the H.E.S.',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'welcomeSubheading',
      title: 'Welcome subheading',
      description: 'Lighter second line. e.g. "How can we help you?"',
      type: 'string',
      initialValue: 'How can we help you?',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'helpPhone',
      title: 'Help phone number',
      description: 'Shown in the Need Help? modal.',
      type: 'string',
      initialValue: '718.241.3000',
    }),
    defineField({
      name: 'helpAddress',
      title: 'Help address',
      type: 'string',
      initialValue: '9502 Seaview Avenue, Brooklyn, NY 11236',
    }),
  ],
  preview: {
    select: {title: 'welcomeHeading'},
    prepare: ({title}) => ({title: 'Kiosk Settings', subtitle: title || 'Global config'}),
  },
})
