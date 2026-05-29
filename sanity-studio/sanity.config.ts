import {defineConfig} from 'sanity'
import {structureTool} from 'sanity/structure'
import {visionTool} from '@sanity/vision'
import {schemaTypes} from './schemas'
import {structure} from './structure'

export default defineConfig({
  name: 'default',
  title: 'H.E.S. Kiosk',

  projectId: 'uoo0e4f2',
  dataset: 'production',

  plugins: [
    structureTool({structure}),
    visionTool(), // GROQ playground at /vision — handy for debugging
  ],

  schema: {
    types: schemaTypes,
  },
})
