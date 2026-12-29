import type { Locale } from "@/i18n/config";
import { stegaClean } from "next-sanity";
import { sanityFetch } from "@/sanity/lib/live";
import {
  COLLECTION_PAGES_QUERY,
  COLLECTION_PAGE_QUERY,
  PAGE_QUERY,
  PAGE_SLUGS_QUERY,
  PRODUCT_PAGE_QUERY,
} from "@/sanity/lib/page-queries";

export async function getProductPage(handle: string, locale: Locale) {
  "use cache";
  const { data } = await sanityFetch({ query: PRODUCT_PAGE_QUERY, params: { handle, locale } });
  return stegaClean(data);
}

export async function getCollectionPage(handle: string, locale: Locale) {
  "use cache";
  const { data } = await sanityFetch({ query: COLLECTION_PAGE_QUERY, params: { handle, locale } });
  return stegaClean(data);
}

export async function listCollectionPages() {
  "use cache";
  const { data } = await sanityFetch({ query: COLLECTION_PAGES_QUERY });
  return stegaClean(data).flatMap(({ handle }) => (handle ? [{ handle }] : []));
}

export async function getPage(slug: string, locale: Locale) {
  "use cache";
  const { data } = await sanityFetch({ query: PAGE_QUERY, params: { slug, locale } });
  return stegaClean(data);
}

export async function listPageSlugs() {
  "use cache";
  const { data } = await sanityFetch({ query: PAGE_SLUGS_QUERY });
  return stegaClean(data).flatMap(({ slug }) => (slug ? [slug] : []));
}
