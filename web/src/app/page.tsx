import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Sections from "@/components/sections/Sections";
import { getPage } from "@/lib/pages";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage("home");
  return {
    title: page?.title ?? "Home",
    description: page?.seoDescription ?? undefined,
    alternates: { canonical: "/" },
  };
}

export default async function HomePage() {
  const page = await getPage("home");
  if (!page) notFound();
  return <Sections sections={page.sections ?? []} />;
}
