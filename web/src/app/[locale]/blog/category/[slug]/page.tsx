import { PUBLISHED, requestFetchOptions } from "@/sanity/lib/live";
import { stegaClean } from "next-sanity";
import { localeAlternates, localePath, toLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import type { Locale } from "@/i18n/config";
import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import BlogListingView from "@/components/blog/BlogListingView";
import {
  getBlogCategoryBySlug,
  listBlogCategories,
  listBlogTags,
  listPublishedBlogPosts,
} from "@/lib/blog/data";
import { createBlogListingJsonLd, serializeJsonLd } from "@/lib/blog/json-ld";
import { normalizeBlogFilters } from "@/lib/blog/urls";

type CategoryParams = Promise<{ locale: string; slug: string }>;
type CategorySearchParams = Promise<Record<string, string | string[] | undefined>>;

function first(value: string | string[] | undefined): string | null {
  return Array.isArray(value) ? value[0] ?? null : value ?? null;
}

export async function generateStaticParams({ params }: { params: { locale: string } }) {
  return (await listBlogCategories(toLocale(params.locale), PUBLISHED)).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params, searchParams }: {
  params: CategoryParams;
  searchParams: CategorySearchParams;
}): Promise<Metadata> {
  const [{ slug, ...rest }, query] = await Promise.all([params, searchParams]);
  const locale = toLocale(rest.locale);
  const t = getDictionary(locale);
  const category = await getBlogCategoryBySlug(slug, locale, await requestFetchOptions(false));
  if (!category) return {};
  const page = Number(first(query.page) ?? "1");
  const tag = first(query.tag);
  const title = t.blog.categoryTitle(category.name);
  const description = category.description ?? t.blog.categoryDescription(category.name);
  const canonical = `/blog/category/${category.slug}`;
  return {
    title,
    description,
    alternates: localeAlternates(locale, canonical),
    robots: page > 1 || tag ? { index: false, follow: true } : undefined,
    openGraph: { title, description, type: "website", url: localePath(locale, canonical) },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default function BlogCategoryPage({ params, searchParams }: {
  params: CategoryParams;
  searchParams: CategorySearchParams;
}) {
  return (
    <Suspense fallback={<p>…</p>}>
      {Promise.all([params, searchParams]).then(([{ slug, locale }, query]) => (
        <Listing slug={slug} query={query} locale={toLocale(locale)} />
      ))}
    </Suspense>
  );
}

async function Listing({
  slug,
  query,
  locale,
}: {
  slug: string;
  query: Awaited<CategorySearchParams>;
  locale: Locale;
}) {
  const filters = normalizeBlogFilters({
    category: slug,
    tag: first(query.tag),
    page: Number(first(query.page) ?? "1"),
  });
  const [category, categories, tags, listing] = await Promise.all([
    getBlogCategoryBySlug(slug, locale),
    listBlogCategories(locale),
    listBlogTags(locale),
    listPublishedBlogPosts(locale, filters),
  ]);
  if (!category) notFound();

  const pathname = `/blog/category/${category.slug}`;
  const description = category.description ?? getDictionary(locale).blog.categoryDescription(category.name);
  const jsonLd = createBlogListingJsonLd({
    origin: process.env.APP_ORIGIN ?? "http://localhost:3000",
    pathname,
    title: stegaClean(category.name),
    description: stegaClean(description),
    listing: stegaClean(listing),
    category: stegaClean(category),
    locale,
  });

  return (
    <>
      <BlogListingView
        listing={listing}
        categories={categories}
        tags={tags}
        pathname={pathname}
        locale={locale}
        activeCategory={category.slug}
        activeTag={filters.tag}
        heading={category.name}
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
