import { PUBLISHED } from "@/sanity/lib/live";
import { DEFAULT_LOCALE, LOCALES, localePath, type Locale } from "@/i18n/config";
import type { MetadataRoute } from "next";
import { listProductHandles } from "@/lib/shopify/product";
import { listCollectionPages, listPageSlugs } from "@/lib/pages";
import { listBlogCategories, listIndexablePosts } from "@/lib/blog/data";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const origin = process.env.APP_ORIGIN ?? "http://localhost:3000";
  const [posts, categories, products, collections, pages] = await Promise.all([
    listIndexablePosts(DEFAULT_LOCALE, PUBLISHED),
    listBlogCategories(DEFAULT_LOCALE, PUBLISHED),
    listProductHandles(),
    listCollectionPages(),
    listPageSlugs(),
  ]);
  const entries: MetadataRoute.Sitemap = [
    { url: `${origin}/`, changeFrequency: "daily", priority: 1 },
    { url: `${origin}/blog`, changeFrequency: "daily", priority: 0.8 },
    ...pages
      .filter((slug) => slug !== "home")
      .map((slug) => ({ url: `${origin}/${slug}`, changeFrequency: "weekly" as const, priority: 0.5 })),
    ...products.map((handle) => ({
      url: `${origin}/products/${handle}`,
      changeFrequency: "daily" as const,
      priority: 0.8,
    })),
    ...collections.map(({ handle }) => ({
      url: `${origin}/collections/${handle}`,
      changeFrequency: "weekly" as const,
      priority: 0.6,
    })),
    ...posts.map(({ slug, updatedAt }) => ({
      url: `${origin}/blog/${slug}`,
      lastModified: updatedAt ?? undefined,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
    ...categories.map(({ slug }) => ({
      url: `${origin}/blog/category/${slug}`,
      changeFrequency: "weekly" as const,
      priority: 0.6,
    })),
  ];
  // One entry per language, each listing the others as alternates.
  return entries.flatMap((entry) => {
    const path = new URL(entry.url).pathname;
    const absolute = (locale: Locale) => `${origin}${localePath(locale, path)}`;
    const languages = Object.fromEntries(LOCALES.map((l) => [l, absolute(l)]));
    return LOCALES.map((locale) => ({ ...entry, url: absolute(locale), alternates: { languages } }));
  });
}
