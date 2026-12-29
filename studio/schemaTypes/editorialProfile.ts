import {defineArrayMember, defineField, defineType} from 'sanity'

const list = (name: string) =>
  defineField({name, type: 'array', of: [defineArrayMember({type: 'string'})]})
const text = (name: string) => defineField({name, type: 'text', rows: 4})

export const editorialProfile = defineType({
  name: 'editorialProfile',
  type: 'document',
  fields: [
    text('audience'),
    list('voiceAttributes'),
    list('doExamples'),
    list('dontExamples'),
    defineField({
      name: 'terminology',
      type: 'array',
      of: [
        defineArrayMember({
          name: 'term',
          type: 'object',
          fields: [
            defineField({name: 'term', type: 'string'}),
            defineField({name: 'guidance', type: 'text', rows: 2}),
          ],
        }),
      ],
    }),
    defineField({name: 'readabilityGoal', type: 'string'}),
    text('ctaGuidance'),
    text('sourceStandards'),
    text('copyrightPolicy'),
    defineField({
      name: 'seoDefaults',
      type: 'object',
      fields: ['titleMin', 'titleMax', 'descriptionMin', 'descriptionMax'].map((name) =>
        defineField({name, type: 'number'}),
      ),
    }),
    list('riskTopics'),
    list('approvedAssetLocations'),
    defineField({name: 'policyVersion', type: 'string'}),
    defineField({name: 'approvedForAutoPublish', type: 'boolean'}),
    defineField({name: 'approvedBy', type: 'string'}),
    defineField({name: 'approvedAt', type: 'datetime'}),
  ],
  preview: {prepare: () => ({title: 'Editorial profile'})},
})
