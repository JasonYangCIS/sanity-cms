import type { NextRequest } from "next/server";
import { getBlogPostBySlug } from "@/lib/blog/data";
import { createBlogMarkdown } from "@/lib/blog/markdown";

export async function GET(
  request: NextRequest,
  { params }: RouteContext<"/api/blog-markdown/[slug]">,
) {
  const { slug } = await params;
  const result = await getBlogPostBySlug(slug);
  if (!result || result.post.noIndex) return new Response("Not found\n", { status: 404 });

  const origin = process.env.APP_ORIGIN ?? request.nextUrl.origin;
  return new Response(createBlogMarkdown(result.post, result.body, origin), {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      Link: `<${result.post.canonicalUrl ?? `${origin}/blog/${result.post.slug}`}>; rel="canonical"`,
      "X-Robots-Tag": "noindex, follow",
    },
  });
}
