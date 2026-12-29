// The Builder "page" entries shown on the live site -> data/site.ndjson.
import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { htmlToBlocks } from "@portabletext/block-tools";
import { Schema } from "@sanity/schema";
import { JSDOM } from "jsdom";

const data = new URL("../data/", import.meta.url);
const entries = JSON.parse(await readFile(new URL("raw/page.json", data), "utf8"));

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
  Object.fromEntries(Object.entries(object).filter(([, v]) => v !== undefined && v !== ""));

const flatten = (elements = []) =>
  elements.flatMap((element) => [element, ...flatten(element.children)]);

// Only these entries are live pages. The rest are test entries, empty, or render nothing.
const pages = { Home: "home", "Blog Architecture": "blog-architecture" };

const skippedBlocks = [];

function sections(entry, slug) {
  const out = [];
  let html = "";
  for (const [i, element] of flatten(entry.data.blocks).entries()) {
    const { name, options = {} } = element.component ?? {};
    const _key = key(`${slug}.${i}`);
    if (name === "Text") {
      html += options.text.replace(/<style[\s\S]*?<\/style>/g, "");
    } else if (name === "HeroCentered") {
      const { heading, body, ctaLabel, ctaHref } = options;
      out.push(compact({ _key, _type: "heroSection", eyebrow: options.eyebrow, heading, body, ctaLabel, ctaHref }));
    } else if (name === "ProductGrid") {
      out.push(compact({ _key, _type: "productGridSection", heading: options.heading, limit: options.limit }));
    } else if (name === "SigilForge") {
      const { eyebrow, heading, headingAccent, body } = options;
      out.push(compact({ _key, _type: "sigilForgeSection", eyebrow, heading, headingAccent, body }));
    } else if (name && name !== "Box") {
      // ListIcon is in the Builder data but is not registered, so the live site never showed it.
      skippedBlocks.push(`${slug}: ${name}`);
    }
  }
  if (html) {
    let n = 0;
    const body = htmlToBlocks(html, blockType, {
      parseHtml: (source) => new JSDOM(source).window.document,
      keyGenerator: () => key(`${slug}.text.${n++}`),
    });
    out.push({ _key: key(`${slug}.text`), _type: "richTextSection", body });
  }
  return out;
}

const docs = entries
  .filter((entry) => pages[entry.name])
  .map((entry) => {
    const slug = pages[entry.name];
    return {
      _id: `page-${slug}`,
      _type: "page",
      title: entry.data.title,
      slug: { _type: "slug", current: slug },
      sections: sections(entry, slug),
    };
  });

await writeFile(new URL("site.ndjson", data), docs.map((d) => JSON.stringify(d)).join("\n") + "\n");
console.log({
  pages: docs.map((d) => `${d.slug.current}: ${d.sections.map((s) => s._type).join(", ")}`),
  skippedEntries: entries.filter((e) => !pages[e.name]).map((e) => e.name),
  skippedBlocks,
});
