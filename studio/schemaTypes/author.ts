import {defineField, defineType} from 'sanity'

export const author = defineType({
  name: 'author',
  type: 'document',
  fields: [
    defineField({name: 'name', type: 'string', validation: (rule) => rule.required()}),
    defineField({name: 'slug', type: 'slug', options: {source: 'name'}}),
    defineField({
      name: 'schemaType',
      title: 'Kind',
      type: 'string',
      options: {list: ['Person', 'Organization']},
      initialValue: 'Person',
    }),
    defineField({name: 'role', type: 'string'}),
    defineField({name: 'bio', type: 'text', rows: 3}),
    defineField({
      name: 'avatar',
      type: 'image',
      options: {hotspot: true},
      fields: [defineField({name: 'alt', title: 'Alternative text', type: 'string'})],
    }),
    defineField({name: 'profileUrl', type: 'url'}),
    defineField({
      name: 'roleTranslations',
      title: 'Role translations',
      type: 'internationalizedArrayString',
    }),
    defineField({
      name: 'bioTranslations',
      title: 'Bio translations',
      type: 'internationalizedArrayText',
    }),
  ],
})
