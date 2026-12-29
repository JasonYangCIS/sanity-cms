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

export async function generateMetadata({
  searchParams,
}: {
  searchParams: BlogSearchParams;
}): Promise<Metadata> {
  const query = await searchParams;
  const filters = normalizeBlogFilters({
    category: first(query.category),
    tag: first(query.tag),
    page: first(query.page) ? Number(first(query.page)) : 1,
  });
  const filtered = Boolean(filters.category || filters.tag || filters.page > 1);
  const title = filtered ? "Filtered articles" : "Blog";
  const description = "Field notes, product stories, and ideas from Builder Shop.";
  return {
    title,
    description,
    alternates: { canonical: "/blog" },
    robots: filtered ? { index: false, follow: true } : undefined,
    openGraph: { title, description, type: "website", url: "/blog" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default function BlogPage({ searchParams }: { searchParams: BlogSearchParams }) {
  return (
    <Suspense fallback={<p>Loading…</p>}>
      {searchParams.then((query) => (
        <Listing query={query} />
      ))}
    </Suspense>
  );
}

async function Listing({ query }: { query: Awaited<BlogSearchParams> }) {
  const filters = normalizeBlogFilters({
    category: first(query.category),
    tag: first(query.tag),
    page: first(query.page) ? Number(first(query.page)) : 1,
  });
  const [listing, categories, tags] = await Promise.all([
    listPublishedBlogPosts(filters),
    listBlogCategories(),
    listBlogTags(),
  ]);

  const heading = "Builder Shop Blog";
  const description = "Field notes, product stories, and ideas from beyond the storefront.";
  const jsonLd = createBlogListingJsonLd({
    origin: process.env.APP_ORIGIN ?? "http://localhost:3000",
    pathname: "/blog",
    title: heading,
    description,
    listing,
  });

  return (
    <>
      <BlogListingView
        listing={listing}
        categories={categories}
        tags={tags}
        pathname="/blog"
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
