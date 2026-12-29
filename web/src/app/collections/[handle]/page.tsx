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
  params: Promise<{ handle: string }>;
}): Promise<Metadata> {
  const { handle } = await params;
  const page = await getCollectionPage(handle);
  if (!page) return {};
  return {
    title: page.title ?? handle,
    description: page.seoDescription ?? undefined,
    alternates: { canonical: `/collections/${handle}` },
  };
}

export default function CollectionPage({ params }: { params: Promise<{ handle: string }> }) {
  return (
    <Suspense fallback={<p>Loading…</p>}>
      {params.then(({ handle }) => (
        <Collection handle={handle} />
      ))}
    </Suspense>
  );
}

async function Collection({ handle }: { handle: string }) {
  const page = await getCollectionPage(handle);
  if (!page) notFound();
  return <Sections sections={page.sections ?? []} />;
}
