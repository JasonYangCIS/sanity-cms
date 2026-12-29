import { INTL_LOCALES, localePath, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import {
  BlogCard,
  BlogFilters,
  BlogGrid,
} from "@jasonyangcis/core-ui";
import BlogAnalyticsBoundary from "@/components/blog/BlogAnalyticsBoundary";
import { blogListingHref, slugifyTag } from "@/lib/blog/urls";
import type { BlogPost } from "@/types/blog.types";
import type { BlogListingViewProps } from "./BlogListingView.types";

function formatPublishedAt(value: string | null, locale: Locale): string | null {
  if (!value) return null;
  return new Intl.DateTimeFormat(INTL_LOCALES[locale], {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(new Date(value));
}

function PostCard({ post, locale }: { post: BlogPost; locale: Locale }) {
  return (
    <BlogCard
      title={post.title}
      href={localePath(locale, `/blog/${post.slug}`)}
      excerpt={post.excerpt}
      category={post.categories[0]?.name}
      imageSrc={post.featuredImage?.url}
      imageAlt={post.featuredImage?.alt}
      publishedAt={post.publishedAt}
      publishedLabel={formatPublishedAt(post.publishedAt, locale)}
    />
  );
}

export default function BlogListingView({
  listing,
  categories,
  tags,
  pathname,
  activeCategory,
  activeTag,
  heading,
  description,
  locale,
}: BlogListingViewProps) {
  const t = getDictionary(locale);
  const base = localePath(locale, pathname);
  const featured = listing.page === 1 ? listing.posts.find((post) => post.featured) ?? null : null;
  const recent = featured ? listing.posts.filter((post) => post.id !== featured.id) : listing.posts;
  const previousHref = listing.hasPreviousPage
    ? blogListingHref(base, { category: activeCategory, tag: activeTag, page: listing.page - 1 })
    : null;
  const nextHref = listing.hasNextPage
    ? blogListingHref(base, { category: activeCategory, tag: activeTag, page: listing.page + 1 })
    : null;

  return (
    <BlogAnalyticsBoundary>
      <header data-slot="blog-listing-header">
        <p data-slot="blog-listing-eyebrow">{t.blog.eyebrow}</p>
        <h1>{heading}</h1>
        {description ? <p>{description}</p> : null}
      </header>
      {categories.length > 0 ? (
        <BlogFilters
          data-blog-analytics="filters"
          ariaLabel={t.blog.filterCategory}
          activeValue={activeCategory ?? "all"}
          items={[
            { label: t.blog.all, value: "all", href: blogListingHref(base, { tag: activeTag }) },
            ...categories.map((category) => ({
              label: category.name,
              value: category.slug,
              href: blogListingHref(localePath(locale, "/blog"), { category: category.slug, tag: activeTag }),
            })),
          ]}
        />
      ) : null}

      {tags.length > 0 ? (
        <BlogFilters
          data-blog-analytics="filters"
          ariaLabel={t.blog.filterTag}
          activeValue={activeTag ?? "all"}
          items={[
            { label: t.blog.all, value: "all", href: blogListingHref(base, { category: activeCategory }) },
            ...tags.map((tag) => ({
              label: `#${tag}`,
              value: slugifyTag(tag),
              href: blogListingHref(base, { category: activeCategory, tag: slugifyTag(tag) }),
            })),
          ]}
        />
      ) : null}

      {activeCategory || activeTag ? (
        <p data-slot="blog-clear-filters">
          <a data-slot="blog-filter-link" href={base}>
            {t.blog.clearFilters}
          </a>
        </p>
      ) : null}

      {featured ? (
        <section data-slot="blog-featured" aria-labelledby="featured-article-heading">
          <h2 id="featured-article-heading">{t.blog.featured}</h2>
          <PostCard post={featured} locale={locale} />
        </section>
      ) : null}

      <section data-slot="blog-recent" aria-labelledby="recent-articles-heading">
        <h2 id="recent-articles-heading">{featured ? t.blog.recent : t.blog.articles}</h2>
        {recent.length > 0 ? (
          <BlogGrid ariaLabel={t.blog.listLabel}>
            {recent.map((post) => <PostCard key={post.id} post={post} locale={locale} />)}
          </BlogGrid>
        ) : (
          <p data-slot="blog-empty-state">{t.blog.empty}</p>
        )}
      </section>

      {/* core-ui's BlogPagination hardcodes "Page x of y", so this mirrors its markup. */}
      {listing.totalPages > 1 ? (
        <nav data-slot="blog-pagination" data-blog-analytics="pagination" aria-label={t.blog.pagination}>
          {previousHref ? (
            <a data-slot="blog-pagination-previous" rel="prev" href={previousHref}>{t.blog.previous}</a>
          ) : null}
          <span data-slot="blog-pagination-status" aria-current="page">
            {t.blog.pageOf(listing.page, listing.totalPages)}
          </span>
          {nextHref ? (
            <a data-slot="blog-pagination-next" rel="next" href={nextHref}>{t.blog.next}</a>
          ) : null}
        </nav>
      ) : null}
    </BlogAnalyticsBoundary>
  );
}
