// Product and collection page sections -> data/pages.ndjson. Products themselves stay in Shopify.
import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { htmlToBlocks } from "@portabletext/block-tools";
import { Schema } from "@sanity/schema";
import { JSDOM } from "jsdom";

const data = new URL("../data/", import.meta.url);
const load = async (model) =>
  JSON.parse(await readFile(new URL(`raw/${model}.json`, data), "utf8"));

const blockType = Schema.compile({
  name: "migration",
  types: [
    { name: "doc", type: "object", fields: [{ name: "body", type: "array", of: [{ type: "block" }] }] },
  ],
})
  .get("doc")
  .fields[0].type;

const key = (seed) => createHash("sha1").update(seed).digest("hex").slice(0, 12);
const compact = (object) =>
  Object.fromEntries(
    Object.entries(object).filter(([, v]) => v !== undefined && v !== null && v !== ""),
  );
const richText = (html, seed) => {
  if (!html) return undefined;
  let n = 0;
  return htmlToBlocks(html, blockType, {
    parseHtml: (source) => new JSDOM(source).window.document,
    keyGenerator: () => key(`${seed}.${n++}`),
  });
};

const skipped = [];

function sections(elements, seed) {
  return (elements ?? []).flatMap((element, i) => {
    const path = `${seed}.${i}`;
    const { name, options = {} } = element.component ?? {};
    const base = { _key: key(path) };
    const list = (items, type, map) =>
      (items ?? []).map((item, j) => compact({ _key: key(`${path}.${j}`), _type: type, ...map(item, j) }));
    switch (name) {
      case undefined:
        return sections(element.children, path);
      case "ProductGrid":
        return [
          compact({
            ...base,
            _type: "productGridSection",
            heading: options.heading,
            collectionHandle: options.collectionHandle,
            query: options.query,
            limit: options.limit,
            enableControls: options.enableControls,
          }),
        ];
      case "ProductGridSelected":
        return [
          compact({
            ...base,
            _type: "selectedProductsSection",
            heading: options.heading,
            handles: options.handles.map((h) => h.shopifyProductHandle).filter(Boolean),
          }),
        ];
      case "CompareCards":
        return [
          {
            ...base,
            _type: "compareCardsSection",
            items: list(options.items, "compareCard", (item, j) => ({
              label: item.label,
              productHandle: item.productHandle,
              image: item.image
                ? compact({ _type: "image", _sanityAsset: `image@${item.image}`, alt: item.imageAlt })
                : undefined,
              sidebarContent: richText(item.sidebarContent, `${path}.${j}.sidebar`),
            })),
          },
        ];
      case "FaqList":
        return [
          compact({
            ...base,
            _type: "faqSection",
            heading: options.heading,
            items: list(options.items, "faq", (item, j) => ({
              question: item.question,
              answer: richText(item.answerHtml, `${path}.${j}.answer`),
            })),
          }),
        ];
      default:
        skipped.push(`${seed}: ${name}`);
        return [];
    }
  });
}

const documents = [];
for (const entry of await load("product")) {
  documents.push({
    _id: `productPage-${entry.id}`,
    _type: "productPage",
    title: entry.name,
    handle: entry.data.handle,
    sections: sections(entry.data.blocks, entry.id),
  });
}
for (const entry of await load("collection")) {
  const path = entry.query?.find((q) => q.property === "urlPath")?.value;
  const handle = entry.data.handle ?? [path].flat()[0]?.split("/").pop();
  documents.push({
    _id: `collectionPage-${entry.id}`,
    _type: "collectionPage",
    title: entry.name,
    handle,
    sections: sections(entry.data.blocks, entry.id),
  });
}

await writeFile(new URL("pages.ndjson", data), documents.map((d) => JSON.stringify(d)).join("\n") + "\n");
console.log({
  pages: documents.map((d) => `${d._type} ${d.handle}: ${d.sections.map((s) => s._type).join(", ")}`),
  skipped,
});
