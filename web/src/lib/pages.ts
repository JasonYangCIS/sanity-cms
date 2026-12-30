import type { Locale } from "@/i18n/config";
import { cleanCodeFields } from "@/sanity/lib/clean";
import { PUBLISHED, requestFetchOptions, sanityFetch, type FetchOptions } from "@/sanity/lib/live";
import {
  COLLECTION_PAGES_QUERY,
  COLLECTION_PAGE_QUERY,
  PAGE_QUERY,
  PAGE_SLUGS_QUERY,
  PRODUCT_PAGE_QUERY,
} from "@/sanity/lib/page-queries";

async function fetchProductPage(handle: string, locale: Locale, options: FetchOptions) {
  "use cache";
  const { data } = await sanityFetch({ query: PRODUCT_PAGE_QUERY, params: { handle, locale }, ...options });
  return cleanCodeFields(data);
}

async function fetchCollectionPage(handle: string, locale: Locale, options: FetchOptions) {
  "use cache";
  const { data } = await sanityFetch({ query: COLLECTION_PAGE_QUERY, params: { handle, locale }, ...options });
  return cleanCodeFields(data);
}

async function fetchPage(slug: string, locale: Locale, options: FetchOptions) {
  "use cache";
  const { data } = await sanityFetch({ query: PAGE_QUERY, params: { slug, locale }, ...options });
  return cleanCodeFields(data);
}

export async function getProductPage(handle: string, locale: Locale, options?: FetchOptions) {
  return fetchProductPage(handle, locale, options ?? (await requestFetchOptions()));
}

export async function getCollectionPage(handle: string, locale: Locale, options?: FetchOptions) {
  return fetchCollectionPage(handle, locale, options ?? (await requestFetchOptions()));
}

export async function getPage(slug: string, locale: Locale, options?: FetchOptions) {
  return fetchPage(slug, locale, options ?? (await requestFetchOptions()));
}

// The two lists below feed generateStaticParams and the sitemap, so they are always published.
export async function listCollectionPages() {
  "use cache";
  const { data } = await sanityFetch({ query: COLLECTION_PAGES_QUERY, ...PUBLISHED });
  return data.flatMap(({ handle }) => (handle ? [{ handle }] : []));
}

export async function listPageSlugs() {
  "use cache";
  const { data } = await sanityFetch({ query: PAGE_SLUGS_QUERY, ...PUBLISHED });
  return data.flatMap(({ slug }) => (slug ? [slug] : []));
}
