import { defineQuery } from "next-sanity";

export const BLOG_POSTS_QUERY = defineQuery(`
  *[_type == "post" && defined(slug.current)] | order(coalesce(publishedAt, updatedAt) desc){
    _id, title, "slug": slug.current, excerpt, seoTitle, seoDescription, canonicalUrl, focusKeyword,
    noIndex, featured, tags, publishedAt, updatedAt, readingTimeMinutes, cta,
    "featuredImage": featuredImage{
      alt, "url": asset->url,
      "width": asset->metadata.dimensions.width, "height": asset->metadata.dimensions.height
    },
    "author": author->{
      _id, name, "slug": slug.current, schemaType, bio, profileUrl,
      "avatar": avatar{ alt, "url": asset->url }
    },
    "categories": categories[]->{ _id, title, "slug": slug.current, description },
    "relatedPostIds": relatedPosts[]._ref
  }
`);

export const BLOG_POST_DETAIL_QUERY = defineQuery(`
  *[_type == "post" && slug.current == $slug][0]{ body, citations }
`);

export const BLOG_CATEGORIES_QUERY = defineQuery(`
  *[_type == "category" && defined(slug.current)] | order(title asc){
    _id, title, "slug": slug.current, description
  }
`);
