import { stegaClean } from "next-sanity";
import type { BLOG_POST_DETAIL_QUERY_RESULT } from "../../../sanity.types";
import type { BlogFaq } from "@/types/blog.types";

export type BlogBody = NonNullable<NonNullable<BLOG_POST_DETAIL_QUERY_RESULT>["body"]>;
export type BlogTextBlock = Extract<BlogBody[number], { _type: "block" }>;

export function blockText(block: BlogTextBlock): string {
  return stegaClean((block.children ?? []).map((child) => child.text ?? "").join(""));
}

export function countWords(body: BlogBody): number | null {
  const text = body.flatMap((b) => (b._type === "block" ? [blockText(b)] : [])).join(" ");
  return text.match(/[\p{L}\p{N}]+(?:[’'-][\p{L}\p{N}]+)*/gu)?.length ?? null;
}

const FAQ_HEADINGS = ["frequently asked questions", "preguntas frecuentes", "questions fréquentes"];

/** Questions are the H3s under a "Frequently asked questions" H2, in any site language. */
export function extractFaqs(body: BlogBody): BlogFaq[] {
  const faqs: BlogFaq[] = [];
  let inSection = false;
  for (const block of body) {
    if (block._type !== "block") continue;
    const text = blockText(block).trim();
    if (block.style === "h2") inSection = FAQ_HEADINGS.includes(text.toLowerCase());
    else if (!inSection) continue;
    else if (block.style === "h3") faqs.push({ question: text, answer: "" });
    else {
      const last = faqs.at(-1);
      if (last) last.answer = `${last.answer} ${text}`.trim();
    }
  }
  return faqs.filter((faq) => faq.question && faq.answer);
}
