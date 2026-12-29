import { stegaClean } from "next-sanity";
import { localeAlternates, localePath, toLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import type { Locale } from "@/i18n/config";
import type { Metadata } from "next";
import { Suspense } from "react";
import BlogListingView from "@/components/blog/BlogListingView";
import { listBlogCategories, listBlogTags, listPublishedBlogPosts } from "@/lib/blog/data";
import { createBlogListingJsonLd, serializeJsonLd } from "@/lib/blog/json-ld";
import { normalizeBlogFilters } from "@/lib/blog/urls";

type BlogSearchParams = Promise<Record<string, string | string[] | undefined>>;

function first(value: string | string[] | undefined): string | null {
  return Array.isArray(value) ? value[0] ?? null : value ?? null;
}

type LocaleParams = Promise<{ locale: string }>;

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: LocaleParams;
  searchParams: BlogSearchParams;
}): Promise<Metadata> {
  const locale = toLocale((await params).locale);
  const t = getDictionary(locale);
  const query = await searchParams;
  const filters = normalizeBlogFilters({
    category: first(query.category),
    tag: first(query.tag),
    page: first(query.page) ? Number(first(query.page)) : 1,
  });
  const filtered = Boolean(filters.category || filters.tag || filters.page > 1);
  const title = filtered ? t.blog.filteredTitle : t.blog.title;
  const description = t.meta.blogDescription;
  return {
    title,
    description,
    alternates: localeAlternates(locale, "/blog"),
    robots: filtered ? { index: false, follow: true } : undefined,
    openGraph: { title, description, type: "website", url: localePath(locale, "/blog") },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function BlogPage({
  params,
  searchParams,
}: {
  params: LocaleParams;
  searchParams: BlogSearchParams;
}) {
  const locale = toLocale((await params).locale);
  return (
    <Suspense fallback={<p>{getDictionary(locale).common.loading}</p>}>
      {searchParams.then((query) => (
        <Listing query={query} locale={locale} />
      ))}
    </Suspense>
  );
}

async function Listing({ query, locale }: { query: Awaited<BlogSearchParams>; locale: Locale }) {
  const t = getDictionary(locale);
  const filters = normalizeBlogFilters({
    category: first(query.category),
    tag: first(query.tag),
    page: first(query.page) ? Number(first(query.page)) : 1,
  });
  const [listing, categories, tags] = await Promise.all([
    listPublishedBlogPosts(locale, filters),
    listBlogCategories(locale),
    listBlogTags(locale),
  ]);

  const heading = t.blog.heading;
  const description = t.blog.intro;
  const jsonLd = createBlogListingJsonLd({
    origin: process.env.APP_ORIGIN ?? "http://localhost:3000",
    pathname: "/blog",
    title: heading,
    description,
    listing: stegaClean(listing),
    locale,
  });

  return (
    <>
      <BlogListingView
        listing={listing}
        categories={categories}
        tags={tags}
        pathname="/blog"
        locale={locale}
        activeCategory={filters.category}
        activeTag={filters.tag}
        heading={heading}
        description={description}
      />
      <script
        type="application/ld+json"
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />
    </>
  );
}
