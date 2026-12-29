import { defineQuery } from "next-sanity";

const SECTION_FIELDS = `
  ...,
  _type == "heroSection" => { "imageUrl": image.asset->url, "imageAlt": image.alt },
  _type == "compareCardsSection" => {
    items[]{ ..., "imageUrl": image.asset->url, "imageAlt": image.alt }
  }
`;

const SECTIONS = `
  sections[]{
    ${SECTION_FIELDS},
    _type == "personalizedSection" => {
      variants[]{
        _key,
        "audience": audience->{
          "key": slug.current, signedIn, orderHistory, cart, visitor, campaign, countries,
          startsAt, endsAt
        },
        sections[]{ ${SECTION_FIELDS} }
      },
      fallback[]{ ${SECTION_FIELDS} }
    }
  }
`;

export const PRODUCT_PAGE_QUERY = defineQuery(`
  coalesce(
    *[_type == "productPage" && handle == $handle && language == $locale][0],
    *[_type == "productPage" && handle == $handle && coalesce(language, "en") == "en"][0]
  ){ ${SECTIONS} }
`);

export const COLLECTION_PAGE_QUERY = defineQuery(`
  coalesce(
    *[_type == "collectionPage" && handle == $handle && language == $locale][0],
    *[_type == "collectionPage" && handle == $handle && coalesce(language, "en") == "en"][0]
  ){ title, seoDescription, ${SECTIONS} }
`);

export const COLLECTION_PAGES_QUERY = defineQuery(`
  *[_type == "collectionPage" && defined(handle) && coalesce(language, "en") == "en"]{ handle }
`);

export const PAGE_QUERY = defineQuery(`
  coalesce(
    *[_type == "page" && slug.current == $slug && language == $locale][0],
    *[_type == "page" && slug.current == $slug && coalesce(language, "en") == "en"][0]
  ){ title, seoDescription, ${SECTIONS} }
`);

export const PAGE_SLUGS_QUERY = defineQuery(`
  *[_type == "page" && defined(slug.current) && coalesce(language, "en") == "en"]{ "slug": slug.current }
`);
