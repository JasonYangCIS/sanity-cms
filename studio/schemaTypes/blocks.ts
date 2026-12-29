import {defineArrayMember, defineField, defineType} from 'sanity'

export const callout = defineType({
  name: 'callout',
  type: 'object',
  fields: [
    defineField({
      name: 'variant',
      type: 'string',
      options: {list: ['note', 'tip', 'warning']},
      initialValue: 'note',
    }),
    defineField({name: 'title', type: 'string'}),
    defineField({name: 'body', type: 'text', rows: 4, validation: (rule) => rule.required()}),
  ],
})

export const cta = defineType({
  name: 'cta',
  title: 'Call to action',
  type: 'object',
  fields: [
    defineField({name: 'heading', type: 'string'}),
    defineField({name: 'body', type: 'text', rows: 3}),
    defineField({name: 'actionLabel', type: 'string'}),
    defineField({name: 'actionHref', title: 'Link (URL or path)', type: 'string'}),
    defineField({name: 'variant', type: 'string'}),
  ],
})

export const dataTable = defineType({
  name: 'dataTable',
  title: 'Table',
  type: 'object',
  fields: [
    defineField({name: 'caption', type: 'string'}),
    defineField({name: 'headers', type: 'array', of: [defineArrayMember({type: 'string'})]}),
    defineField({
      name: 'rows',
      type: 'array',
      of: [
        defineArrayMember({
          name: 'row',
          type: 'object',
          fields: [
            defineField({name: 'cells', type: 'array', of: [defineArrayMember({type: 'string'})]}),
          ],
          preview: {
            select: {cells: 'cells'},
            prepare: ({cells}) => ({title: (cells ?? []).join(' | ')}),
          },
        }),
      ],
    }),
  ],
  preview: {select: {title: 'caption'}},
})
