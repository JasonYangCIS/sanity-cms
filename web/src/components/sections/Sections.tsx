import { toHTML } from "@portabletext/to-html";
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

async function renderSection(section: Section) {
  switch (section._type) {
    case "heroSection": {
      const props = {
        eyebrow: section.eyebrow,
        heading: section.heading ?? "",
        body: section.body,
        ctaLabel: section.ctaLabel,
        ctaHref: section.ctaHref,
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
        <div className="prose-page" dangerouslySetInnerHTML={{ __html: toHTML(section.body) }} />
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
      const data = await resolveProductGrid(options);
      return (
        <SwrFallback fallback={{ [productGridKey(options)]: data }}>
          <ProductGridClient {...options} />
        </SwrFallback>
      );
    }
    case "selectedProductsSection": {
      const handles = section.handles ?? [];
      const key = selectedProductsKey(handles);
      const results = await resolveProductsByHandles(handles);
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
            sidebarContent: item.sidebarContent ? toHTML(item.sidebarContent) : null,
          }))}
        />
      );
    case "faqSection":
      return (
        <FaqList
          heading={section.heading}
          items={(section.items ?? []).map((item) => ({
            question: item.question ?? "",
            answerHtml: item.answer ? toHTML(item.answer) : null,
          }))}
        />
      );
    default:
      return null;
  }
}

export default async function Sections({ sections }: { sections: Section[] }) {
  const rendered = await Promise.all(
    sections.map(async (section) => (
      <div key={section._key}>{await renderSection(section)}</div>
    )),
  );
  return <div className="flex flex-col gap-12">{rendered}</div>;
}
