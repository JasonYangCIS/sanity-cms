import { localeAlternates, toLocale } from "@/i18n/config";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Sections from "@/components/sections/Sections";
import { getPage, listPageSlugs } from "@/lib/pages";

type Params = Promise<{ locale: string; slug: string }>;

export async function generateStaticParams() {
  const slugs = (await listPageSlugs()).filter((slug) => slug !== "home");
  // cacheComponents rejects an empty list.
  return (slugs.length ? slugs : ["not-found"]).map((slug) => ({ slug }));
}

async function getRoutedPage(params: Params) {
  const { slug, locale } = await params;
  // The "home" document is served at "/" only.
  return slug === "home" ? null : getPage(slug, toLocale(locale));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const page = await getRoutedPage(params);
  if (!page) return {};
  const { slug, locale } = await params;
  return {
    title: page.title,
    description: page.seoDescription ?? undefined,
    alternates: localeAlternates(toLocale(locale), `/${slug}`),
  };
}

export default async function CmsPage({ params }: { params: Params }) {
  const page = await getRoutedPage(params);
  if (!page) notFound();
  return <Sections sections={page.sections ?? []} locale={toLocale((await params).locale)} />;
}
