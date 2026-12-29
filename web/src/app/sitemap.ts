import type { MetadataRoute } from "next";
import { listProductHandles } from "@/lib/shopify/product";
import { listCollectionPages, listPageSlugs } from "@/lib/pages";
import { listBlogCategories, listIndexablePosts } from "@/lib/blog/data";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const origin = process.env.APP_ORIGIN ?? "http://localhost:3000";
  const [posts, categories, products, collections, pages] = await Promise.all([
    listIndexablePosts(),
    listBlogCategories(),
    listProductHandles(),
    listCollectionPages(),
    listPageSlugs(),
  ]);
  return [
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
}
