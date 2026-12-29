import {defineArrayMember, defineField, defineType} from 'sanity'

const choice = (name: string, title: string, options: [string, string][]) =>
  defineField({
    name,
    title,
    type: 'string',
    description: 'Leave empty to ignore',
    options: {list: options.map(([value, label]) => ({value, title: label})), layout: 'radio'},
  })

const RULES = [
  'signedIn',
  'orderHistory',
  'cart',
  'visitor',
  'campaign',
  'countries',
  'startsAt',
  'endsAt',
] as const

export const audience = defineType({
  name: 'audience',
  title: 'Audience',
  type: 'document',
  description: 'A group of visitors. Every rule that is filled in must be true.',
  validation: (r) =>
    r.custom((doc) =>
      RULES.some((rule) => {
        const value = doc?.[rule]
        return Array.isArray(value) ? value.length > 0 : Boolean(value)
      })
        ? true
        : 'Fill in at least one rule',
    ),
  fields: [
    defineField({name: 'title', type: 'string', validation: (r) => r.required()}),
    defineField({
      name: 'slug',
      title: 'Key',
      description: 'Used to preview the audience: ?previewAudience=key',
      type: 'slug',
      options: {source: 'title'},
      validation: (r) => r.required(),
    }),
    choice('signedIn', 'Signed in', [
      ['yes', 'Signed in'],
      ['no', 'Signed out'],
    ]),
    choice('orderHistory', 'Order history', [
      ['some', 'Has ordered before'],
      ['none', 'Signed in, no orders yet'],
    ]),
    choice('cart', 'Cart', [
      ['filled', 'Has items'],
      ['empty', 'Empty'],
    ]),
    choice('visitor', 'Visitor', [
      ['new', 'First visit'],
      ['returning', 'Came back after 30 minutes or more'],
    ]),
    defineField({
      name: 'campaign',
      description: 'Matches the utm_campaign value of the link they arrived by (kept for 30 days)',
      type: 'string',
    }),
    defineField({
      name: 'countries',
      description: 'Two-letter codes such as FR or ES',
      type: 'array',
      of: [defineArrayMember({type: 'string', validation: (r) => r.regex(/^[A-Z]{2}$/)})],
      options: {layout: 'tags'},
    }),
    defineField({name: 'startsAt', title: 'From', type: 'datetime'}),
    defineField({name: 'endsAt', title: 'Until', type: 'datetime'}),
  ],
  preview: {select: {title: 'title', subtitle: 'slug.current'}},
})

/** Everything that can go inside a variant. Personalized blocks do not nest. */
export const BASIC_SECTIONS = [
  'heroSection',
  'productGridSection',
  'selectedProductsSection',
  'compareCardsSection',
  'faqSection',
  'richTextSection',
  'sigilForgeSection',
]

const sectionList = (name: string, title: string) =>
  defineField({
    name,
    title,
    type: 'array',
    of: BASIC_SECTIONS.map((type) => defineArrayMember({type})),
  })

export const personalizedSection = defineType({
  name: 'personalizedSection',
  title: 'Personalized',
  type: 'object',
  fields: [
    defineField({name: 'name', type: 'string', description: 'Only shown in the Studio'}),
    defineField({
      name: 'variants',
      description: 'The first variant whose audience matches the visitor is shown',
      type: 'array',
      of: [
        defineArrayMember({
          name: 'variant',
          type: 'object',
          fields: [
            defineField({
              name: 'audience',
              type: 'reference',
              to: [{type: 'audience'}],
              validation: (r) => r.required(),
            }),
            sectionList('sections', 'Content'),
          ],
          preview: {
            select: {title: 'audience.title'},
            prepare: ({title}) => ({title: title ?? 'Choose an audience'}),
          },
        }),
      ],
    }),
    sectionList('fallback', 'Everyone else'),
  ],
  preview: {
    select: {title: 'name', variants: 'variants'},
    prepare: ({title, variants}) => ({
      title,
      subtitle: `Personalized · ${variants?.length ?? 0} variants`,
    }),
  },
})
