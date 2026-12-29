import {documentInternationalization} from '@sanity/document-internationalization'
import {defineConfig, type Template} from 'sanity'
import {internationalizedArray} from 'sanity-plugin-internationalized-array'
import {structureTool} from 'sanity/structure'
import {visionTool} from '@sanity/vision'
import {BASE_LANGUAGE, LANGUAGES, LOCALIZED_TYPES} from './languages'
import {schemaTypes} from './schemaTypes'

export default defineConfig({
  name: 'default',
  title: 'sanity-cms',

  projectId: 'fpygimyg',
  // Override to preview a migration run: SANITY_STUDIO_DATASET=migration-test npm run dev
  dataset: process.env.SANITY_STUDIO_DATASET || 'production',

  plugins: [
    structureTool(),
    visionTool(),
    // One document per language.
    documentInternationalization({supportedLanguages: LANGUAGES, schemaTypes: LOCALIZED_TYPES}),
    // Translated fields on shared documents (categories and authors).
    internationalizedArray({
      languages: LANGUAGES.filter((language) => language.id !== BASE_LANGUAGE),
      fieldTypes: ['string', 'text'],
    }),
  ],

  schema: {
    types: schemaTypes,
    // New documents start in English; the translation menu creates the others.
    templates: (prev): Template[] => [
      ...prev,
      ...LOCALIZED_TYPES.map((schemaType) => ({
        id: `${schemaType}-${BASE_LANGUAGE}`,
        title: `${schemaType} (English)`,
        schemaType,
        parameters: [{name: 'language', type: 'string'}],
        value: ({language}: {language: string}) => ({language}),
      })),
    ],
  },
  document: {
    newDocumentOptions: (prev) => [
      ...prev.filter((item) => !LOCALIZED_TYPES.includes(item.templateId)),
      ...LOCALIZED_TYPES.map((schemaType) => ({
        templateId: `${schemaType}-${BASE_LANGUAGE}`,
        parameters: {language: BASE_LANGUAGE},
      })),
    ],
  },
})
