import {defineArrayMember, defineField, defineType} from 'sanity'
import {isUniqueInLanguage, languageField} from './i18n'

const heading = defineField({name: 'heading', type: 'string'})
const handleHint = 'The handle from the Shopify URL, for example the-complete-snowboard'

export const productGridSection = defineType({
  name: 'productGridSection',
  title: 'Product grid',
  type: 'object',
  fields: [
    heading,
    defineField({name: 'collectionHandle', type: 'string', description: 'Leave empty for all products'}),
    defineField({name: 'query', title: 'Search query', type: 'string'}),
    defineField({name: 'limit', type: 'number', initialValue: 12, validation: (r) => r.min(1).max(48)}),
    defineField({name: 'enableControls', title: 'Show search, sort and filters', type: 'boolean'}),
  ],
  preview: {select: {title: 'heading'}, prepare: ({title}) => ({title, subtitle: 'Product grid'})},
})

export const selectedProductsSection = defineType({
  name: 'selectedProductsSection',
  title: 'Selected products',
  type: 'object',
  fields: [
    heading,
    defineField({
      name: 'handles',
      title: 'Product handles',
      description: handleHint,
      type: 'array',
      of: [defineArrayMember({type: 'string'})],
      validation: (r) => r.required().max(24),
    }),
  ],
  preview: {select: {title: 'heading'}, prepare: ({title}) => ({title, subtitle: 'Selected products'})},
})

export const compareCardsSection = defineType({
  name: 'compareCardsSection',
  title: 'Compare cards',
  type: 'object',
  fields: [
    defineField({
      name: 'items',
      type: 'array',
      of: [
        defineArrayMember({
          name: 'compareCard',
          type: 'object',
          fields: [
            defineField({name: 'label', type: 'string', validation: (r) => r.required()}),
            defineField({name: 'productHandle', type: 'string', description: handleHint}),
            defineField({
              name: 'image',
              type: 'image',
              options: {hotspot: true},
              fields: [defineField({name: 'alt', title: 'Alternative text', type: 'string'})],
            }),
            defineField({name: 'sidebarContent', type: 'array', of: [defineArrayMember({type: 'block'})]}),
          ],
          preview: {select: {title: 'label', subtitle: 'productHandle', media: 'image'}},
        }),
      ],
    }),
  ],
  preview: {prepare: () => ({title: 'Compare cards'})},
})

export const faqSection = defineType({
  name: 'faqSection',
  title: 'FAQ',
  type: 'object',
  fields: [
    heading,
    defineField({
      name: 'items',
      type: 'array',
      of: [
        defineArrayMember({
          name: 'faq',
          type: 'object',
          fields: [
            defineField({name: 'question', type: 'string', validation: (r) => r.required()}),
            defineField({name: 'answer', type: 'array', of: [defineArrayMember({type: 'block'})]}),
          ],
          preview: {select: {title: 'question'}},
        }),
      ],
    }),
  ],
  preview: {select: {title: 'heading'}, prepare: ({title}) => ({title, subtitle: 'FAQ'})},
})

export const heroSection = defineType({
  name: 'heroSection',
  title: 'Hero',
  type: 'object',
  fields: [
    defineField({name: 'eyebrow', type: 'string'}),
    defineField({name: 'heading', type: 'string', validation: (r) => r.required()}),
    defineField({name: 'body', type: 'text', rows: 3}),
    defineField({name: 'ctaLabel', title: 'Button label', type: 'string'}),
    defineField({
      name: 'ctaHref',
      title: 'Button link',
      description: 'A path on this site, such as /design-system, or a full https:// address',
      type: 'string',
      validation: (r) =>
        r.custom((value) =>
          !value || /^(\/(?!\/)|https:\/\/)/.test(value) ? true : 'Use a path or an https:// address',
        ),
    }),
    defineField({
      name: 'image',
      description: 'With an image, the hero is shown in two columns',
      type: 'image',
      options: {hotspot: true},
      fields: [defineField({name: 'alt', title: 'Alternative text', type: 'string'})],
    }),
  ],
  preview: {select: {title: 'heading', media: 'image'}, prepare: (s) => ({...s, subtitle: 'Hero'})},
})

export const sigilForgeSection = defineType({
  name: 'sigilForgeSection',
  title: 'Sigil Forge',
  type: 'object',
  fields: [
    defineField({name: 'eyebrow', type: 'string'}),
    heading,
    defineField({
      name: 'headingAccent',
      title: 'Highlighted word',
      description: 'Part of the heading to show with a glow',
      type: 'string',
    }),
    defineField({name: 'body', type: 'text', rows: 3}),
  ],
  preview: {select: {title: 'heading'}, prepare: ({title}) => ({title, subtitle: 'Sigil Forge'})},
})

export const richTextSection = defineType({
  name: 'richTextSection',
  title: 'Rich text',
  type: 'object',
  fields: [defineField({name: 'body', type: 'array', of: [defineArrayMember({type: 'block'})]})],
  preview: {prepare: () => ({title: 'Rich text'})},
})

const sections = defineField({
  name: 'sections',
  type: 'array',
  of: [
    defineArrayMember({type: 'heroSection'}),
    defineArrayMember({type: 'productGridSection'}),
    defineArrayMember({type: 'selectedProductsSection'}),
    defineArrayMember({type: 'compareCardsSection'}),
    defineArrayMember({type: 'faqSection'}),
    defineArrayMember({type: 'richTextSection'}),
    defineArrayMember({type: 'sigilForgeSection'}),
    defineArrayMember({type: 'personalizedSection'}),
  ],
})

const handle = defineField({
  name: 'handle',
  type: 'string',
  description: handleHint,
  validation: (r) => r.required().regex(/^[a-z0-9-]+$/, {name: 'handle'}),
})

export const productPage = defineType({
  name: 'productPage',
  title: 'Product page content',
  type: 'document',
  fields: [languageField, defineField({name: 'title', type: 'string'}), handle, sections],
  preview: {
    select: {title: 'title', key: 'handle', language: 'language'},
    prepare: ({title, key, language}) => ({
      title,
      subtitle: `${(language ?? 'en').toUpperCase()} · ${key}`,
    }),
  },
})

export const collectionPage = defineType({
  name: 'collectionPage',
  title: 'Collection page',
  type: 'document',
  fields: [languageField, 
    defineField({name: 'title', type: 'string', validation: (r) => r.required()}),
    handle,
    defineField({name: 'seoDescription', title: 'SEO description', type: 'text', rows: 3}),
    sections,
  ],
  preview: {
    select: {title: 'title', key: 'handle', language: 'language'},
    prepare: ({title, key, language}) => ({
      title,
      subtitle: `${(language ?? 'en').toUpperCase()} · ${key}`,
    }),
  },
})

export const page = defineType({
  name: 'page',
  title: 'Page',
  type: 'document',
  fields: [languageField, 
    defineField({name: 'title', type: 'string', validation: (r) => r.required()}),
    defineField({
      name: 'slug',
      description: 'The page address. Use "home" for the front page.',
      type: 'slug',
      options: {source: 'title', isUnique: isUniqueInLanguage},
      validation: (r) => r.required(),
    }),
    defineField({name: 'seoDescription', title: 'SEO description', type: 'text', rows: 3}),
    sections,
  ],
  preview: {
    select: {title: 'title', key: 'slug.current', language: 'language'},
    prepare: ({title, key, language}) => ({
      title,
      subtitle: `${(language ?? 'en').toUpperCase()} · ${key}`,
    }),
  },
})
