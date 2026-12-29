import {defineField, type SlugIsUniqueValidator} from 'sanity'

export const languageField = defineField({
  name: 'language',
  type: 'string',
  readOnly: true,
  hidden: true,
})

/** Translations share a slug, so it only has to be unique within a language. */
export const isUniqueInLanguage: SlugIsUniqueValidator = async (slug, context) => {
  const {document, getClient} = context
  const id = document?._id.replace(/^drafts\./, '')
  return getClient({apiVersion: '2026-01-01'}).fetch(
    `!defined(*[_type == $type && slug.current == $slug && coalesce(language, "en") == $language
      && !(_id in [$id, "drafts." + $id])][0]._id)`,
    {type: document?._type, slug, language: document?.language ?? 'en', id},
    {perspective: 'raw'},
  )
}
