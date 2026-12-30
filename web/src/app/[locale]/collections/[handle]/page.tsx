import { requestFetchOptions } from "@/sanity/lib/live";
import { localeAlternates, toLocale, type Locale } from "@/i18n/config";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import Sections from "@/components/sections/Sections";
import { getCollectionPage, listCollectionPages } from "@/lib/pages";

export async function generateStaticParams() {
  // Cache Components requires at least one param; an unknown handle renders not-found.
  const pages = await listCollectionPages();
  return pages.length ? pages : [{ handle: "all" }];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; handle: string }>;
}): Promise<Metadata> {
  const { handle, ...rest } = await params;
  const locale = toLocale(rest.locale);
  const page = await getCollectionPage(handle, locale, await requestFetchOptions(false));
  if (!page) return {};
  return {
    title: page.title ?? handle,
    description: page.seoDescription ?? undefined,
    alternates: localeAlternates(locale, `/collections/${handle}`),
  };
}

export default function CollectionPage({ params }: { params: Promise<{ locale: string; handle: string }> }) {
  return (
    <Suspense fallback={<p>…</p>}>
      {params.then(({ handle, locale }) => (
        <Collection handle={handle} locale={toLocale(locale)} />
      ))}
    </Suspense>
  );
}

async function Collection({ handle, locale }: { handle: string; locale: Locale }) {
  const page = await getCollectionPage(handle, locale);
  if (!page) notFound();
  return <Sections sections={page.sections ?? []} locale={locale} />;
}
