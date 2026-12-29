import { requestFetchOptions } from "@/sanity/lib/live";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Sections from "@/components/sections/Sections";
import { localeAlternates, toLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getPage } from "@/lib/pages";

export async function generateMetadata({ params }: PageProps<"/[locale]">): Promise<Metadata> {
  const locale = toLocale((await params).locale);
  const page = await getPage("home", locale, await requestFetchOptions(false));
  return {
    title: page?.title ?? getDictionary(locale).common.home,
    description: page?.seoDescription ?? undefined,
    alternates: localeAlternates(locale, "/"),
  };
}

export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const locale = toLocale((await params).locale);
  const page = await getPage("home", locale);
  if (!page) notFound();
  return <Sections sections={page.sections ?? []} locale={locale} />;
}
