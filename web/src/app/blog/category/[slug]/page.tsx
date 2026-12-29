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

type CategoryParams = Promise<{ slug: string }>;
type CategorySearchParams = Promise<Record<string, string | string[] | undefined>>;

function first(value: string | string[] | undefined): string | null {
  return Array.isArray(value) ? value[0] ?? null : value ?? null;
}

export async function generateStaticParams() {
  return (await listBlogCategories()).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params, searchParams }: {
  params: CategoryParams;
  searchParams: CategorySearchParams;
}): Promise<Metadata> {
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  const category = await getBlogCategoryBySlug(slug);
  if (!category) return {};
  const page = Number(first(query.page) ?? "1");
  const tag = first(query.tag);
  const title = `${category.name} articles`;
  const description = category.description ?? `Explore ${category.name} articles from Builder Shop.`;
  const canonical = `/blog/category/${category.slug}`;
  return {
    title,
    description,
    alternates: { canonical },
    robots: page > 1 || tag ? { index: false, follow: true } : undefined,
    openGraph: { title, description, type: "website", url: canonical },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default function BlogCategoryPage({ params, searchParams }: {
  params: CategoryParams;
  searchParams: CategorySearchParams;
}) {
  return (
    <Suspense fallback={<p>Loading…</p>}>
      {Promise.all([params, searchParams]).then(([{ slug }, query]) => (
        <Listing slug={slug} query={query} />
      ))}
    </Suspense>
  );
}

async function Listing({ slug, query }: { slug: string; query: Awaited<CategorySearchParams> }) {
  const filters = normalizeBlogFilters({
    category: slug,
    tag: first(query.tag),
    page: Number(first(query.page) ?? "1"),
  });
  const [category, categories, tags, listing] = await Promise.all([
    getBlogCategoryBySlug(slug),
    listBlogCategories(),
    listBlogTags(),
    listPublishedBlogPosts(filters),
  ]);
  if (!category) notFound();

  const pathname = `/blog/category/${category.slug}`;
  const description = category.description ?? `Explore ${category.name} articles from Builder Shop.`;
  const jsonLd = createBlogListingJsonLd({
    origin: process.env.APP_ORIGIN ?? "http://localhost:3000",
    pathname,
    title: category.name,
    description,
    listing,
    category,
  });

  return (
    <>
      <BlogListingView
        listing={listing}
        categories={categories}
        tags={tags}
        pathname={pathname}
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
