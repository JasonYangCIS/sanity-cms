import { defineQuery } from "next-sanity";

const SECTIONS = `
  sections[]{
    ...,
    _type == "heroSection" => { "imageUrl": image.asset->url, "imageAlt": image.alt },
    _type == "compareCardsSection" => {
      items[]{ ..., "imageUrl": image.asset->url, "imageAlt": image.alt }
    }
  }
`;

export const PRODUCT_PAGE_QUERY = defineQuery(`
  *[_type == "productPage" && handle == $handle][0]{ ${SECTIONS} }
`);

export const COLLECTION_PAGE_QUERY = defineQuery(`
  *[_type == "collectionPage" && handle == $handle][0]{ title, seoDescription, ${SECTIONS} }
`);

export const COLLECTION_PAGES_QUERY = defineQuery(`
  *[_type == "collectionPage" && defined(handle)]{ handle }
`);

export const PAGE_QUERY = defineQuery(`
  *[_type == "page" && slug.current == $slug][0]{ title, seoDescription, ${SECTIONS} }
`);

export const PAGE_SLUGS_QUERY = defineQuery(`
  *[_type == "page" && defined(slug.current)]{ "slug": slug.current }
`);
