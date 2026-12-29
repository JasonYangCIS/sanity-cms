import { BlogCallout, BlogCta, BlogRichText, BlogTable } from "@jasonyangcis/core-ui";
import { PortableText } from "next-sanity";
import type { BlogBody, BlogTextBlock } from "@/lib/blog/portable-text";

type Segment = BlogTextBlock[] | Exclude<BlogBody[number], { _type: "block" }>;

// Consecutive text blocks share one rich-text wrapper so lists and spacing render correctly.
function segment(body: BlogBody): Segment[] {
  const segments: Segment[] = [];
  for (const item of body) {
    if (item._type !== "block") segments.push(item);
    else {
      const last = segments.at(-1);
      if (Array.isArray(last)) last.push(item);
      else segments.push([item]);
    }
  }
  return segments;
}

export default function PostBody({ body }: { body: BlogBody }) {
  return (
    <div>
      {segment(body).map((part) => {
        if (Array.isArray(part)) {
          return (
            <BlogRichText key={part[0]._key}>
              <PortableText value={part} />
            </BlogRichText>
          );
        }
        switch (part._type) {
          case "callout":
            return <BlogCallout key={part._key} title={part.title} body={part.body} variant={part.variant} />;
          case "cta":
            return (
              <BlogCta
                key={part._key}
                data-blog-analytics="cta"
                heading={part.heading}
                body={part.body}
                actionLabel={part.actionLabel}
                actionHref={part.actionHref}
                variant={part.variant === "emphasis" ? "emphasis" : "default"}
              />
            );
          case "dataTable": {
            const columns = (part.headers ?? []).map((header, i) => ({ key: `c${i}`, header }));
            const rows = (part.rows ?? []).map((row) =>
              Object.fromEntries((row.cells ?? []).map((cell, i) => [`c${i}`, cell])),
            );
            return <BlogTable key={part._key} caption={part.caption} columns={columns} rows={rows} />;
          }
          default:
            return null;
        }
      })}
    </div>
  );
}
