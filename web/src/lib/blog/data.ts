import type { Locale } from "@/i18n/config";
import { stegaClean } from "next-sanity";
import { sanityFetch } from "@/sanity/lib/live";
import {
  BLOG_CATEGORIES_QUERY,
  BLOG_POSTS_QUERY,
  BLOG_POST_DETAIL_QUERY,
} from "@/sanity/lib/blog-queries";
import { normalizeBlogFilters, paginate, slugifyTag } from "@/lib/blog/urls";
import { countWords, extractFaqs, type BlogBody } from "@/lib/blog/portable-text";
import type { BlogCategory, BlogListFilters, BlogListing, BlogPost } from "@/types/blog.types";
import type { BLOG_POSTS_QUERY_RESULT } from "../../../sanity.types";

type Row = BLOG_POSTS_QUERY_RESULT[number];

const sized = (url: string, width: number) => `${url}?w=${width}&fit=max&auto=format`;

function toCategory(c: { _id: string; title: string | null; slug: string | null; description: string | null }): BlogCategory {
  return { id: c._id, name: c.title ?? "", slug: c.slug ?? "", description: c.description };
}

function toPost(row: Row): BlogPost {
  const { author, featuredImage, cta } = row;
  return {
    id: row._id,
    slug: row.slug ?? "",
    title: row.title ?? "",
    excerpt: row.excerpt,
    seoTitle: row.seoTitle,
    seoDescription: row.seoDescription,
    canonicalUrl: row.canonicalUrl,
    focusKeyword: row.focusKeyword,
    noIndex: row.noIndex === true,
    featured: row.featured === true,
    featuredImage: featuredImage?.url
      ? {
          url: sized(featuredImage.url, 1600),
          alt: featuredImage.alt,
          width: featuredImage.width,
          height: featuredImage.height,
        }
      : null,
    author: author
      ? {
          id: author._id,
          name: author.name ?? "",
          slug: author.slug,
          schemaType: author.schemaType === "Organization" ? "Organization" : "Person",
          bio: author.bio,
          profileUrl: author.profileUrl,
          avatar: author.avatar?.url
            ? { url: sized(author.avatar.url, 160), alt: author.avatar.alt, width: null, height: null }
            : null,
        }
      : null,
    categories: (row.categories ?? []).map(toCategory),
    tags: row.tags ?? [],
    citations: [],
    relatedPostIds: row.relatedPostIds ?? [],
    cta: cta
      ? {
          heading: cta.heading ?? null,
          body: cta.body ?? null,
          actionLabel: cta.actionLabel ?? null,
          actionHref: cta.actionHref ?? null,
        }
      : null,
    publishedAt: row.publishedAt,
    updatedAt: row.updatedAt,
    readingTimeMinutes: row.readingTimeMinutes,
    wordCount: null,
    faqs: [],
  };
}

async function listAllPosts(locale: Locale): Promise<BlogPost[]> {
  "use cache";
  const { data } = await sanityFetch({ query: BLOG_POSTS_QUERY, params: { locale } });
  return stegaClean(data).map(toPost);
}

export async function listBlogCategories(locale: Locale): Promise<BlogCategory[]> {
  "use cache";
  const { data } = await sanityFetch({ query: BLOG_CATEGORIES_QUERY, params: { locale } });
  return stegaClean(data).map(toCategory);
}

export async function getBlogCategoryBySlug(slug: string, locale: Locale) {
  return (await listBlogCategories(locale)).find((category) => category.slug === slug) ?? null;
}

/** Posts that may appear in listings, feeds and the sitemap. */
export async function listIndexablePosts(locale: Locale) {
  return (await listAllPosts(locale)).filter((post) => !post.noIndex);
}

export async function listBlogTags(locale: Locale) {
  const tags = new Set((await listIndexablePosts(locale)).flatMap((post) => post.tags));
  return [...tags].sort((a, b) => a.localeCompare(b));
}

export async function listPublishedBlogPosts(locale: Locale, filters: BlogListFilters = {}): Promise<BlogListing> {
  const { category, tag, page, pageSize } = normalizeBlogFilters(filters);
  const posts = (await listIndexablePosts(locale))
    .filter((post) => !category || post.categories.some((c) => c.slug === category))
    .filter((post) => !tag || post.tags.some((t) => slugifyTag(t) === tag));
  const { items, ...pagination } = paginate(posts, page, pageSize);
  return { posts: items, ...pagination };
}

export async function getBlogPostBySlug(
  slug: string,
  locale: Locale,
): Promise<{ post: BlogPost; body: BlogBody } | null> {
  "use cache";
  const [posts, result] = await Promise.all([
    listAllPosts(locale),
    sanityFetch({ query: BLOG_POST_DETAIL_QUERY, params: { slug, locale } }),
  ]);
  const data = stegaClean(result.data);
  const summary = posts.find((post) => post.slug === slug);
  if (!summary || !data) return null;
  const body = data.body ?? [];
  return {
    body,
    post: {
      ...summary,
      citations: (data.citations ?? []).map((c) => ({
        id: c._key,
        title: c.title ?? "",
        url: c.url ?? null,
        publisher: c.publisher ?? null,
        accessedAt: c.accessedAt ?? null,
      })),
      wordCount: countWords(body),
      faqs: extractFaqs(body),
    },
  };
}

export async function listRelatedBlogPosts(post: BlogPost, locale: Locale, limit = 3) {
  const categories = new Set(post.categories.map((c) => c.slug));
  return (await listIndexablePosts(locale))
    .filter((other) => other.id !== post.id)
    .filter(
      (other) =>
        post.relatedPostIds.includes(other.id) ||
        other.categories.some((c) => categories.has(c.slug)),
    )
    .slice(0, limit);
}
