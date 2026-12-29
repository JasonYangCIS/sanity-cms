import { defineQuery } from "next-sanity";

// Translations share their English document's slug. A post with no translation
// in the requested language is listed in English.
export const BLOG_POSTS_QUERY = defineQuery(`
  *[_type == "post" && defined(slug.current) && (
    coalesce(language, "en") == $locale ||
    (coalesce(language, "en") == "en" &&
      !(slug.current in *[_type == "post" && language == $locale].slug.current))
  )] | order(coalesce(publishedAt, updatedAt) desc){
    _id, title, "slug": slug.current, excerpt, seoTitle, seoDescription, canonicalUrl, focusKeyword,
    noIndex, featured, tags, publishedAt, updatedAt, readingTimeMinutes, cta,
    "featuredImage": featuredImage{
      alt, "url": asset->url,
      "width": asset->metadata.dimensions.width, "height": asset->metadata.dimensions.height
    },
    "author": author->{
      _id, name, "slug": slug.current, schemaType, profileUrl,
      "bio": coalesce(bioTranslations[language == $locale][0].value, bio),
      "avatar": avatar{ alt, "url": asset->url }
    },
    "categories": categories[]->{
      _id, "slug": slug.current,
      "title": coalesce(titleTranslations[language == $locale][0].value, title),
      "description": coalesce(descriptionTranslations[language == $locale][0].value, description)
    },
    "relatedPostIds": relatedPosts[]._ref
  }
`);

export const BLOG_POST_DETAIL_QUERY = defineQuery(`
  coalesce(
    *[_type == "post" && slug.current == $slug && language == $locale][0],
    *[_type == "post" && slug.current == $slug && coalesce(language, "en") == "en"][0]
  ){ body, citations }
`);

export const BLOG_CATEGORIES_QUERY = defineQuery(`
  *[_type == "category" && defined(slug.current)] | order(title asc){
    _id, "slug": slug.current,
    "title": coalesce(titleTranslations[language == $locale][0].value, title),
    "description": coalesce(descriptionTranslations[language == $locale][0].value, description)
  }
`);
