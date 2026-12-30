import { stegaClean } from "next-sanity";

// In preview, strings carry invisible characters that power click-to-edit. They
// stay on visible text and are removed from anything the code compares, puts in
// a URL or sends to another service.
const CODE_FIELDS = new Set([
  "_id", "_key", "_type", "accessedAt", "actionHref", "campaign", "canonicalUrl", "cart",
  "collectionHandle", "countries", "ctaHref", "endsAt", "handle", "handles", "headingAccent",
  "href", "imageUrl", "key", "language", "listItem", "orderHistory", "productHandle",
  "profileUrl", "publishedAt", "query", "schemaType", "signedIn", "slug", "startsAt", "style",
  "tags", "updatedAt", "url", "variant", "visitor",
]);

// Visible text is still an ordinary string to the components, so the result is
// typed like a fully cleaned one.
export function cleanCodeFields<T>(value: T): ReturnType<typeof stegaClean<T>> {
  return clean(value) as ReturnType<typeof stegaClean<T>>;
}

function clean(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(clean);
  if (!value || typeof value !== "object") return value;
  // The Sigil Forge looks for the highlighted word inside its heading.
  const sigil = (value as { _type?: unknown })._type;
  const isSigil = typeof sigil === "string" && stegaClean(sigil) === "sigilForgeSection";
  return Object.fromEntries(
    Object.entries(value).map(([key, item]) => [
      key,
      CODE_FIELDS.has(key) || (isSigil && key === "heading") ? stegaClean(item) : clean(item),
    ]),
  );
}
