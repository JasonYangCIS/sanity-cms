import {defineArrayMember, defineField, defineType} from 'sanity'

const strings = (name: string, title?: string) =>
  defineField({name, title, type: 'array', of: [defineArrayMember({type: 'string'})]})

export const post = defineType({
  name: 'post',
  title: 'Blog post',
  type: 'document',
  groups: [
    {name: 'content', default: true},
    {name: 'seo', title: 'SEO'},
    {name: 'editorial'},
  ],
  fields: [
    defineField({name: 'title', type: 'string', group: 'content', validation: (r) => r.required()}),
    defineField({
      name: 'slug',
      type: 'slug',
      group: 'content',
      options: {source: 'title'},
      validation: (r) => r.required(),
    }),
    defineField({name: 'excerpt', type: 'text', rows: 3, group: 'content'}),
    defineField({name: 'author', type: 'reference', to: [{type: 'author'}], group: 'content'}),
    defineField({
      name: 'categories',
      type: 'array',
      group: 'content',
      of: [defineArrayMember({type: 'reference', to: [{type: 'category'}]})],
      validation: (r) => r.unique(),
    }),
    {...strings('tags'), group: 'content', options: {layout: 'tags'}},
    defineField({name: 'featured', type: 'boolean', group: 'content', initialValue: false}),
    defineField({
      name: 'featuredImage',
      type: 'image',
      group: 'content',
      options: {hotspot: true},
      fields: [defineField({name: 'alt', title: 'Alternative text', type: 'string'})],
    }),
    defineField({
      name: 'body',
      type: 'array',
      group: 'content',
      of: [
        defineArrayMember({
          type: 'block',
          // The page shell owns the H1, so body headings start at H2.
          styles: [
            {title: 'Normal', value: 'normal'},
            {title: 'Heading 2', value: 'h2'},
            {title: 'Heading 3', value: 'h3'},
          ],
        }),
        defineArrayMember({type: 'callout'}),
        defineArrayMember({type: 'cta'}),
        defineArrayMember({type: 'dataTable'}),
      ],
    }),
    defineField({name: 'cta', title: 'Call to action', type: 'cta', group: 'content'}),
    defineField({
      name: 'relatedPosts',
      type: 'array',
      group: 'content',
      of: [defineArrayMember({type: 'reference', to: [{type: 'post'}]})],
    }),
    defineField({name: 'publishedAt', type: 'datetime', group: 'content'}),
    defineField({name: 'updatedAt', type: 'datetime', group: 'content'}),
    defineField({name: 'readingTimeMinutes', type: 'number', group: 'content'}),

    defineField({name: 'seoTitle', title: 'SEO title', type: 'string', group: 'seo'}),
    defineField({name: 'seoDescription', title: 'SEO description', type: 'text', rows: 3, group: 'seo'}),
    defineField({name: 'focusKeyword', type: 'string', group: 'seo'}),
    defineField({name: 'canonicalUrl', title: 'Canonical URL', type: 'url', group: 'seo'}),
    defineField({name: 'ogImage', title: 'Social share image', type: 'image', group: 'seo'}),
    defineField({name: 'noIndex', title: 'Hide from search engines', type: 'boolean', group: 'seo'}),

    defineField({
      name: 'citations',
      type: 'array',
      group: 'editorial',
      of: [
        defineArrayMember({
          name: 'citation',
          type: 'object',
          fields: [
            defineField({name: 'title', type: 'string'}),
            defineField({name: 'publisher', type: 'string'}),
            defineField({name: 'url', type: 'url'}),
            defineField({name: 'accessedAt', type: 'datetime'}),
            defineField({name: 'primarySource', type: 'boolean'}),
          ],
        }),
      ],
    }),
    defineField({
      name: 'assetRights',
      type: 'array',
      group: 'editorial',
      of: [
        defineArrayMember({
          name: 'assetRight',
          type: 'object',
          fields: ['assetId', 'approvalId', 'license', 'rightsOwner', 'rightsStatus', 'sourceUrl'].map(
            (name) => defineField({name, type: 'string'}),
          ),
          preview: {select: {title: 'assetId', subtitle: 'license'}},
        }),
      ],
    }),
    defineField({name: 'revisionSummary', type: 'text', rows: 3, group: 'editorial'}),
    defineField({name: 'editorialPolicyVersion', type: 'string', group: 'editorial'}),
    defineField({name: 'lastReviewedAt', type: 'datetime', group: 'editorial'}),
  ],
  preview: {select: {title: 'title', subtitle: 'slug.current', media: 'featuredImage'}},
})
