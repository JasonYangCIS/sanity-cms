import { PUBLISHED, requestFetchOptions } from "@/sanity/lib/live";
import { stegaClean } from "next-sanity";
import { INTL_LOCALES, localeAlternates, localePath, toLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  BlogArticleHeader,
  BlogAuthorBio,
  BlogCta,
  BlogReferences,
  BlogRelatedPosts,
} from "@jasonyangcis/core-ui";
import BlogAnalyticsBoundary from "@/components/blog/BlogAnalyticsBoundary";
import PostBody from "@/components/blog/PostBody";
import { getBlogPostBySlug, listIndexablePosts, listRelatedBlogPosts } from "@/lib/blog/data";
import { createBlogJsonLd, serializeJsonLd } from "@/lib/blog/json-ld";
import { Suspense } from "react";

type ArticleParams = Promise<{ locale: string; slug: string }>;

function publishedLabel(value: string | null, locale: Locale): string | null {
  if (!value) return null;
  return new Intl.DateTimeFormat(INTL_LOCALES[locale], {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  }).format(new Date(value));
}

export async function generateStaticParams({ params }: { params: { locale: string } }) {
  return (await listIndexablePosts(toLocale(params.locale), PUBLISHED)).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: { params: ArticleParams }): Promise<Metadata> {
  const { slug, ...rest } = await params;
  const locale = toLocale(rest.locale);
  const result = await getBlogPostBySlug(slug, locale, await requestFetchOptions(false));
  if (!result) return {};
  const { post } = result;
  const title = post.seoTitle ?? post.title;
  const description = post.seoDescription ?? post.excerpt ?? undefined;
  const canonical = post.canonicalUrl ?? localePath(locale, `/blog/${post.slug}`);
  const images = post.featuredImage ? [{ url: post.featuredImage.url, alt: post.featuredImage.alt ?? post.title }] : undefined;
  return {
    title,
    description,
    alternates: post.canonicalUrl ? { canonical } : localeAlternates(locale, `/blog/${post.slug}`),
    robots: post.noIndex ? { index: false, follow: false } : undefined,
    openGraph: {
      type: "article",
      url: canonical,
      title,
      description,
      images,
      publishedTime: post.publishedAt ?? undefined,
      modifiedTime: post.updatedAt ?? undefined,
      authors: post.author ? [post.author.name] : undefined,
      tags: post.tags,
    },
    twitter: { card: "summary_large_image", title, description, images: images?.map(({ url }) => url) },
  };
}

export default function BlogArticlePage({ params }: { params: ArticleParams }) {
  return (
    <Suspense fallback={<p>…</p>}>
      {params.then(({ slug, locale }) => (
        <Article slug={slug} locale={toLocale(locale)} />
      ))}
    </Suspense>
  );
}

async function Article({ slug, locale }: { slug: string; locale: Locale }) {
  const t = getDictionary(locale);
  const href = (path: string) => localePath(locale, path);
  const result = await getBlogPostBySlug(slug, locale);
  if (!result) notFound();
  const { body, post } = result;
  const related = await listRelatedBlogPosts(post, locale);
  const origin = process.env.APP_ORIGIN ?? "http://localhost:3000";
  const jsonLd = createBlogJsonLd({ origin, post: stegaClean(post), locale });

  return (
    <BlogAnalyticsBoundary postId={post.id}>
      <nav aria-label={t.blog.breadcrumb} data-slot="blog-breadcrumb">
        <ol>
          <li><Link href={href("/")}>{t.common.home}</Link></li>
          <li aria-hidden="true">/</li>
          <li><Link href={href("/blog")}>{t.blog.title}</Link></li>
          <li aria-hidden="true">/</li>
          {post.categories[0] ? (
            <>
              <li>
                <Link href={href(`/blog/category/${post.categories[0].slug}`)}>
                  {post.categories[0].name}
                </Link>
              </li>
              <li aria-hidden="true">/</li>
            </>
          ) : null}
          <li aria-current="page">{post.title}</li>
        </ol>
      </nav>

      <article data-slot="blog-article">
        <BlogArticleHeader
          title={post.title}
          eyebrow={post.categories[0]?.name ?? t.blog.dispatch}
          description={post.excerpt}
          authorName={post.author?.name}
          publishedAt={post.publishedAt}
          publishedLabel={publishedLabel(post.publishedAt, locale)}
          readingTime={post.readingTimeMinutes ? t.blog.readingTime(post.readingTimeMinutes) : null}
          imageSrc={post.featuredImage?.url}
          imageAlt={post.featuredImage?.alt}
        />

        <section data-slot="blog-article-body" aria-label={t.blog.content}>
          <PostBody body={body} locale={locale} />
        </section>

        <BlogReferences
          heading={t.blog.sources}
          items={post.citations.map((citation) => ({
            title: citation.title,
            href: citation.url && href(citation.url),
            description: citation.publisher,
          }))}
        />

        {post.author ? (
          <BlogAuthorBio
            name={post.author.name}
            bio={post.author.bio}
            avatarSrc={post.author.avatar?.url}
            avatarAlt={post.author.avatar?.alt ?? post.author.name}
          />
        ) : null}
      </article>

      <BlogRelatedPosts
        heading={t.blog.related}
        data-blog-analytics="related"
        posts={related.map((relatedPost) => ({
          title: relatedPost.title,
          href: href(`/blog/${relatedPost.slug}`),
          excerpt: relatedPost.excerpt,
          imageSrc: relatedPost.featuredImage?.url,
          imageAlt: relatedPost.featuredImage?.alt,
        }))}
      />

      {post.cta ? (
        <BlogCta
          data-blog-analytics="cta"
          heading={post.cta.heading}
          body={post.cta.body}
          actionLabel={post.cta.actionLabel}
          actionHref={post.cta.actionHref && href(post.cta.actionHref)}
          variant="emphasis"
        />
      ) : null}

      <nav aria-label={t.blog.navigation} data-slot="blog-article-navigation">
        <Link href={href("/blog")}>{t.blog.allDispatches}</Link>
        {post.categories[0] ? (
          <Link href={href(`/blog/category/${post.categories[0].slug}`)}>
            {t.blog.moreIn(post.categories[0].name)}
          </Link>
        ) : null}
      </nav>

      <script
        type="application/ld+json"
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />
    </BlogAnalyticsBoundary>
  );
}
