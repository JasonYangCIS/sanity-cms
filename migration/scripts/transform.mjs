// Turn data/raw into data/import.ndjson. Deterministic: reruns produce the same IDs and keys.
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
    {
      name: "post",
      type: "object",
      fields: [{ name: "body", type: "array", of: [{ type: "block" }] }],
    },
  ],
})
  .get("post")
  .fields.find((field) => field.name === "body").type;

const issues = [];
const key = (seed) => createHash("sha1").update(seed).digest("hex").slice(0, 12);
const keyed = (items, seed) => items.map((item, i) => ({ _key: key(`${seed}.${i}`), ...item }));
const compact = (object) =>
  Object.fromEntries(
    Object.entries(object).filter(([, v]) => v !== undefined && v !== null && v !== ""),
  );
const image = (url, alt) =>
  url ? compact({ _type: "image", _sanityAsset: `image@${url}`, alt }) : undefined;
const slug = (current) => (current ? { _type: "slug", current } : undefined);
const ref = (type, id) => ({ _type: "reference", _ref: `${type}-${id}` });
const date = (value) => (value ? new Date(value).toISOString() : undefined);

function richText(html, seed) {
  let n = 0;
  return htmlToBlocks(html, blockType, {
    parseHtml: (source) => new JSDOM(source).window.document,
    keyGenerator: () => key(`${seed}.${n++}`),
  });
}

function body(elements, seed) {
  return elements.flatMap((element, i) => {
    const path = `${seed}.${i}`;
    const { name, options = {} } = element.component ?? {};
    const children = body(element.children ?? [], path);
    const block = { _key: key(path), ...compact({ variant: options.variant }) };
    switch (name) {
      case undefined: // layout wrapper
        return children;
      case "BlogRichText":
        return [...richText(options.html ?? "", path), ...children];
      case "BlogCallout":
        return [{ ...block, _type: "callout", ...compact({ title: options.title, body: options.body }) }];
      case "BlogCta":
        return [{ ...block, _type: "cta", ...ctaFields(options) }];
      case "BlogTable":
        return [
          {
            ...block,
            _type: "dataTable",
            ...compact({ caption: options.caption }),
            headers: options.columns.map((column) => column.header),
            rows: keyed(
              options.rows.map((row) => ({
                _type: "row",
                cells: options.columns.map((column) => String(row[column.key] ?? "")),
              })),
              `${path}.rows`,
            ),
          },
        ];
      default:
        issues.push(`${seed}: unsupported component ${name}`);
        return children;
    }
  });
}

// Links to the old site become paths on this one.
function localHref(url) {
  const old = "https://builder-nextjs-shopify-sandbox.vercel.app";
  if (url === old) return "/";
  return url?.startsWith(`${old}/`) ? url.slice(old.length) : url;
}

function ctaFields({ heading, body, actionLabel, actionHref }) {
  return compact({ heading, body, actionLabel, actionHref: localHref(actionHref) });
}

const documents = [];

for (const { id, data: d } of await load("blog-author")) {
  documents.push(
    compact({
      _id: `author-${id}`,
      _type: "author",
      name: d.name,
      slug: slug(d.slug),
      schemaType: d.schemaType,
      role: d.role,
      bio: d.bio,
      avatar: image(d.avatar, d.avatarAlt),
      profileUrl: d.profileUrl,
    }),
  );
}

for (const { id, data: d } of await load("blog-category")) {
  documents.push(
    compact({
      _id: `category-${id}`,
      _type: "category",
      title: d.name,
      slug: slug(d.slug),
      description: d.description,
      seoTitle: d.seoTitle,
      seoDescription: d.seoDescription,
    }),
  );
}

const handled = new Set([
  "title", "slug", "excerpt", "author", "categories", "tags", "featured", "featuredImage",
  "featuredImageAlt", "blocks", "cta", "relatedPosts", "publishedAt", "updatedAt",
  "readingTimeMinutes", "seoTitle", "seoDescription", "focusKeyword", "canonicalUrl", "ogImage",
  "noIndex", "citations", "assetRights", "revisionSummary", "editorialPolicyVersion",
  "lastReviewedAt",
]);
// Builder editor internals, not content.
const internal = new Set(["jsCode", "tsCode", "httpRequests", "inputs", "state", "cssCode"]);
const dropped = new Set();

for (const entry of await load("blog-post")) {
  const { id, data: d } = entry;
  Object.keys(d)
    .filter((field) => !handled.has(field) && !internal.has(field))
    .forEach((field) => dropped.add(field));

  const content = body(d.blocks ?? [], id);
  if (!content.length) issues.push(`${d.slug}: empty body`);

  documents.push(
    compact({
      _id: `post-${id}`,
      _type: "post",
      title: d.title,
      slug: slug(d.slug),
      excerpt: d.excerpt,
      author: d.author?.id ? ref("author", d.author.id) : undefined,
      categories: keyed(
        (d.categories ?? []).map(({ category }) => ref("category", category.id)),
        `${id}.categories`,
      ),
      tags: (d.tags ?? []).map(({ tag }) => tag),
      featured: d.featured,
      featuredImage: image(d.featuredImage, d.featuredImageAlt),
      body: content,
      cta: d.cta ? { _type: "cta", ...ctaFields(d.cta) } : undefined,
      relatedPosts: d.relatedPosts?.length
        ? keyed(d.relatedPosts.map(({ post }) => ref("post", post.id)), `${id}.related`)
        : undefined,
      // Same fallback the old site used.
      publishedAt: date(d.publishedAt ?? entry.firstPublished),
      updatedAt: date(d.updatedAt ?? entry.lastUpdated),
      readingTimeMinutes: d.readingTimeMinutes,
      seoTitle: d.seoTitle,
      seoDescription: d.seoDescription,
      focusKeyword: d.focusKeyword,
      // The site uses the post's own address when this is empty.
      canonicalUrl: localHref(d.canonicalUrl) === d.canonicalUrl ? d.canonicalUrl : undefined,
      ogImage: image(d.ogImage),
      noIndex: d.noIndex,
      citations: keyed(
        (d.citations ?? []).map(({ id: _, accessedAt, ...citation }) =>
          compact({ _type: "citation", ...citation, accessedAt: date(accessedAt) }),
        ),
        `${id}.citations`,
      ),
      assetRights: keyed(
        (d.assetRights ?? []).map((right) => ({ _type: "assetRight", ...right })),
        `${id}.rights`,
      ),
      revisionSummary: d.revisionSummary,
      editorialPolicyVersion: d.editorialPolicyVersion,
      lastReviewedAt: date(d.lastReviewedAt),
    }),
  );
}

const [profile] = await load("editorial-profile");
if (profile) {
  const d = profile.data;
  const values = (items, field) => (items ?? []).map((item) => item[field]);
  documents.push(
    compact({
      // A dot in the ID keeps the document unreadable without a token, even on a public dataset.
      _id: "private.editorialProfile",
      _type: "editorialProfile",
      audience: d.audience,
      voiceAttributes: values(d.voiceAttributes, "attribute"),
      doExamples: values(d.doExamples, "example"),
      dontExamples: values(d.dontExamples, "example"),
      terminology: keyed(
        (d.terminology ?? []).map((term) => ({ _type: "term", ...term })),
        "terminology",
      ),
      readabilityGoal: d.readabilityGoal,
      ctaGuidance: d.ctaGuidance,
      sourceStandards: d.sourceStandards,
      copyrightPolicy: d.copyrightPolicy,
      seoDefaults: d.seoDefaults,
      riskTopics: values(d.riskTopics, "topic"),
      approvedAssetLocations: values(d.approvedAssetLocations, "location"),
      policyVersion: d.policyVersion,
      approvedForAutoPublish: d.approvedForAutoPublish,
      approvedBy: d.approvedBy,
      approvedAt: date(d.approvedAt),
    }),
  );
}

const ids = new Set(documents.map((doc) => doc._id));
JSON.stringify(documents, (name, value) => {
  if (name === "_ref" && !ids.has(value)) issues.push(`missing reference target ${value}`);
  return value;
});

await writeFile(new URL("import.ndjson", data), documents.map((d) => JSON.stringify(d)).join("\n") + "\n");

// Fidelity check: visible text must survive the HTML to Portable Text conversion.
const squash = (s) => s.replace(/\s+/g, "");
for (const { id, data: d } of await load("blog-post")) {
  const htmls = [];
  JSON.stringify(d.blocks, (name, value) => (name === "html" && htmls.push(value), value));
  const before = htmls.map((h) => new JSDOM(h).window.document.body.textContent).join("");
  const after = documents
    .find((doc) => doc._id === `post-${id}`)
    .body.filter((b) => b._type === "block")
    .flatMap((b) => b.children.map((c) => c.text))
    .join("");
  if (squash(before) !== squash(after)) issues.push(`${d.slug}: rich text differs after conversion`);
}

const counts = documents.reduce((c, d) => ({ ...c, [d._type]: (c[d._type] ?? 0) + 1 }), {});
console.log({ counts, droppedFields: [...dropped], issues });
if (issues.length) process.exitCode = 1;
