import { localePath, type Locale } from "@/i18n/config";
import { Suspense } from "react";
import { escapeHTML, toHTML, uriLooksSafe } from "@portabletext/to-html";
import { chooseVariant } from "@/lib/personalization/context";
import { personalizeText } from "@/lib/personalization/match";
import CompareCards from "@/components/shopify/CompareCards/CompareCards";
import HeroCentered from "@/components/marketing/HeroCentered/HeroCentered";
import HeroSplit from "@/components/marketing/HeroSplit/HeroSplit";
import SigilForge from "@/components/marketing/SigilForge/SigilForge";
import FaqList from "@/components/marketing/FaqList/FaqList";
import ProductGridClient from "@/components/shopify/ProductGrid/ProductGridClient";
import { productGridKey } from "@/components/shopify/ProductGrid/ProductGrid.shared";
import ProductGridSelectedClient from "@/components/shopify/ProductGridSelected/ProductGridSelectedClient";
import { selectedProductsKey } from "@/components/shopify/ProductGridSelected/ProductGridSelected.shared";
import { resolveProductGrid, resolveProductsByHandles } from "@/lib/shopify/product";
import type { PAGE_QUERY_RESULT } from "../../../sanity.types";
import SwrFallback from "./SwrFallback";

type Section = NonNullable<NonNullable<PAGE_QUERY_RESULT>["sections"]>[number];
type Personalized = Extract<Section, { _type: "personalizedSection" }>;

/** Rich text from Sanity, with site links kept in the visitor's language. */
function toLocalizedHtml(blocks: Parameters<typeof toHTML>[0], locale: Locale) {
  return toHTML(blocks, {
    components: {
      marks: {
        link: ({ children, value }) =>
          `<a href="${escapeHTML(localePath(locale, uriLooksSafe(value?.href ?? "") ? value.href : "#"))}">${children}</a>`,
      },
    },
  });
}

async function renderSection(section: Section, locale: Locale) {
  switch (section._type) {
    case "heroSection": {
      const props = {
        eyebrow: section.eyebrow,
        heading: section.heading ?? "",
        body: section.body,
        ctaLabel: section.ctaLabel,
        ctaHref: section.ctaHref && localePath(locale, section.ctaHref),
      };
      return section.imageUrl ? (
        <HeroSplit
          {...props}
          imageUrl={`${section.imageUrl}?w=1200&fit=max&auto=format`}
          imageAlt={section.imageAlt ?? ""}
        />
      ) : (
        <HeroCentered {...props} headingLevel="h1" />
      );
    }
    case "sigilForgeSection":
      // Unset fields fall back to the component's own copy.
      return (
        <SigilForge
          eyebrow={section.eyebrow ?? undefined}
          heading={section.heading ?? undefined}
          headingAccent={section.headingAccent ?? undefined}
          body={section.body ?? undefined}
        />
      );
    case "richTextSection":
      return section.body ? (
        <div className="prose-page" dangerouslySetInnerHTML={{ __html: toLocalizedHtml(section.body, locale) }} />
      ) : null;
    case "productGridSection": {
      const options = {
        heading: section.heading,
        collectionHandle: section.collectionHandle,
        query: section.query,
        limit: section.limit ?? 12,
        enableControls: section.enableControls,
      };
      // Prefetch so the products are in the server HTML.
      const data = await resolveProductGrid({ ...options, locale });
      return (
        <SwrFallback fallback={{ [productGridKey({ ...options, locale })]: data }}>
          <ProductGridClient {...options} />
        </SwrFallback>
      );
    }
    case "selectedProductsSection": {
      const handles = section.handles ?? [];
      const key = selectedProductsKey(handles, locale);
      const results = await resolveProductsByHandles(handles, locale);
      return (
        <SwrFallback fallback={key ? { [key]: { results } } : {}}>
          <ProductGridSelectedClient
            heading={section.heading}
            handles={handles.map((shopifyProductHandle) => ({ shopifyProductHandle }))}
          />
        </SwrFallback>
      );
    }
    case "compareCardsSection":
      return (
        <CompareCards
          items={(section.items ?? []).map((item) => ({
            label: item.label ?? "",
            productHandle: item.productHandle ?? null,
            image: item.imageUrl ? `${item.imageUrl}?w=800&fit=max&auto=format` : "",
            imageAlt: item.imageAlt ?? null,
            sidebarContent: item.sidebarContent ? toLocalizedHtml(item.sidebarContent, locale) : null,
          }))}
        />
      );
    case "faqSection":
      return (
        <FaqList
          heading={section.heading}
          items={(section.items ?? []).map((item) => ({
            question: item.question ?? "",
            answerHtml: item.answer ? toLocalizedHtml(item.answer, locale) : null,
          }))}
        />
      );
    case "personalizedSection": {
      // Everyone gets the default content at once; a matching variant streams in.
      const fallback = <SectionList sections={section.fallback ?? []} locale={locale} />;
      return (
        <Suspense fallback={fallback}>
          <PersonalizedContent section={section} locale={locale} fallback={fallback} />
        </Suspense>
      );
    }
    default:
      return null;
  }
}

async function PersonalizedContent({
  section,
  locale,
  fallback,
}: {
  section: Personalized;
  locale: Locale;
  fallback: React.ReactNode;
}) {
  const variants = section.variants ?? [];
  const { variant, firstName } = await chooseVariant(variants);
  if (!variant) return fallback;
  // {firstName} in a heading or text is replaced with the signed-in customer's name.
  const sections = (variant.sections ?? []).map((inner) => personalizeText(inner, firstName));
  return <SectionList sections={sections} locale={locale} />;
}

async function SectionList({ sections, locale }: { sections: Section[]; locale: Locale }) {
  const rendered = await Promise.all(
    sections.map(async (section) => (
      <div key={section._key}>{await renderSection(section, locale)}</div>
    )),
  );
  return <div className="flex flex-col gap-12">{rendered}</div>;
}

export default function Sections({ sections, locale }: { sections: Section[]; locale: Locale }) {
  return <SectionList sections={sections} locale={locale} />;
}
