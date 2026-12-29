import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Sections from "@/components/sections/Sections";
import { getPage, listPageSlugs } from "@/lib/pages";

type Params = Promise<{ slug: string }>;

export async function generateStaticParams() {
  const slugs = (await listPageSlugs()).filter((slug) => slug !== "home");
  // cacheComponents rejects an empty list.
  return (slugs.length ? slugs : ["not-found"]).map((slug) => ({ slug }));
}

async function getRoutedPage(params: Params) {
  const { slug } = await params;
  // The "home" document is served at "/" only.
  return slug === "home" ? null : getPage(slug);
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const page = await getRoutedPage(params);
  if (!page) return {};
  const { slug } = await params;
  return {
    title: page.title,
    description: page.seoDescription ?? undefined,
    alternates: { canonical: `/${slug}` },
  };
}

export default async function CmsPage({ params }: { params: Params }) {
  const page = await getRoutedPage(params);
  if (!page) notFound();
  return <Sections sections={page.sections ?? []} />;
}
