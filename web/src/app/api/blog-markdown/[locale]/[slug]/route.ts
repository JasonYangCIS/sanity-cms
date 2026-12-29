import { PUBLISHED } from "@/sanity/lib/live";
import { localePath, toLocale } from "@/i18n/config";
import type { NextRequest } from "next/server";
import { getBlogPostBySlug } from "@/lib/blog/data";
import { createBlogMarkdown } from "@/lib/blog/markdown";

export async function GET(
  request: NextRequest,
  { params }: RouteContext<"/api/blog-markdown/[locale]/[slug]">,
) {
  const { slug, ...rest } = await params;
  const locale = toLocale(rest.locale);
  const result = await getBlogPostBySlug(slug, locale, PUBLISHED);
  if (!result || result.post.noIndex) return new Response("Not found\n", { status: 404 });

  const origin = process.env.APP_ORIGIN ?? request.nextUrl.origin;
  return new Response(createBlogMarkdown(result.post, result.body, origin, locale), {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      Link: `<${result.post.canonicalUrl ?? `${origin}${localePath(locale, `/blog/${result.post.slug}`)}`}>; rel="canonical"`,
      "X-Robots-Tag": "noindex, follow",
    },
  });
}
