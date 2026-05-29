import type {StructureBuilder} from 'sanity/structure'

/**
 * Custom desk structure:
 * - Kiosk Settings opens DIRECTLY on the singleton (id "global") — no list view.
 * - Content types are listed individually so editors can find them fast.
 * - Search Analytics tucked at the bottom (high-volume, low-edit).
 */
export const structure = (S: StructureBuilder) =>
  S.list()
    .title('H.E.S. Kiosk')
    .items([
      S.listItem()
        .title('⚙️  Kiosk Settings')
        .id('kioskSettings')
        .child(
          S.document()
            .schemaType('kioskSettings')
            .documentId('global')
            .title('Kiosk Settings'),
        ),

      S.divider(),

      S.documentTypeListItem('programGroup').title('📚  Programs'),
      S.documentTypeListItem('serviceGroup').title('🤝  Services'),
      S.documentTypeListItem('event').title('🎉  Events'),
      S.documentTypeListItem('calendarEntry').title('🗓️  Calendar'),

      S.divider(),

      S.documentTypeListItem('kioskAnalytics').title('📊  Search Analytics'),
    ])
