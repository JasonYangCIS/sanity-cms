import { blockText, type BlogBody, type BlogTextBlock } from "@/lib/blog/portable-text";
import type { BlogPost } from "@/types/blog.types";

function inline(block: BlogTextBlock): string {
  return (block.children ?? [])
    .map((child) => {
      let text = child.text ?? "";
      if (!text.trim()) return text;
      if (child.marks?.includes("em")) text = `_${text}_`;
      if (child.marks?.includes("strong")) text = `**${text}**`;
      return text;
    })
    .join("");
}

function bodyMarkdown(body: BlogBody): string {
  const parts: string[] = [];
  let previousWasList = false;
  for (const item of body) {
    let text = "";
    const isList = item._type === "block" && Boolean(item.listItem);
    if (item._type === "block") {
      const prefix = item.listItem
        ? item.listItem === "number" ? "1. " : "- "
        : item.style === "h2" ? "## " : item.style === "h3" ? "### " : "";
      text = prefix + inline(item);
    } else if (item._type === "callout") {
      text = `> ${[item.title, item.body].filter(Boolean).join(" — ")}`;
    } else if (item._type === "dataTable") {
      const row = (cells: string[]) => `| ${cells.map((c) => c.replace(/\|/g, "\\|")).join(" | ")} |`;
      const headers = item.headers ?? [];
      text = [
        ...(item.caption ? [`*${item.caption}*`, ""] : []),
        row(headers),
        row(headers.map(() => "---")),
        ...(item.rows ?? []).map((r) => row(r.cells ?? [])),
      ].join("\n");
    }
    if (!text || (item._type === "block" && !blockText(item).trim())) continue;
    parts.push((parts.length ? (isList && previousWasList ? "\n" : "\n\n") : "") + text);
    previousWasList = isList;
  }
  return parts.join("");
}

const isoDate = (value: string | null) => (value ? new Date(value).toISOString().slice(0, 10) : null);

export function createBlogMarkdown(post: BlogPost, body: BlogBody, origin: string): string {
  const url = post.canonicalUrl ?? `${origin}/blog/${post.slug}`;
  const frontmatter = [
    "---",
    `title: ${JSON.stringify(post.title)}`,
    `canonical: ${JSON.stringify(url)}`,
    `published: ${JSON.stringify(isoDate(post.publishedAt))}`,
    `updated: ${JSON.stringify(isoDate(post.updatedAt))}`,
    `author: ${JSON.stringify(post.author?.name ?? null)}`,
    `categories: ${JSON.stringify(post.categories.map((c) => c.name))}`,
    `tags: ${JSON.stringify(post.tags)}`,
    "---",
  ];
  const sources = post.citations.map(
    (c) => `- ${c.url ? `[${c.title}](${c.url})` : c.title}${c.publisher ? ` — ${c.publisher}` : ""}`,
  );
  const { cta } = post;
  const sections = [
    `# ${post.title}`,
    post.excerpt,
    post.featuredImage && `![${post.featuredImage.alt ?? post.title}](${post.featuredImage.url})`,
    bodyMarkdown(body),
    sources.length ? ["## Sources", ...sources].join("\n") : null,
    cta?.heading &&
      [
        `## ${cta.heading}`,
        cta.body,
        cta.actionHref && cta.actionLabel && `[${cta.actionLabel}](${cta.actionHref})`,
      ].filter(Boolean).join("\n\n"),
  ].filter(Boolean);
  return `${frontmatter.join("\n")}\n\n${sections.join("\n\n").trim()}\n`;
}
