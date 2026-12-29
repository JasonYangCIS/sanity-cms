// Snapshot published Builder entries to data/raw. Drafts are intentionally excluded.
import { mkdir, writeFile } from "node:fs/promises";

const apiKey = process.env.NEXT_PUBLIC_BUILDER_API_KEY;
if (!apiKey) throw new Error("Set NEXT_PUBLIC_BUILDER_API_KEY");

const models = ["blog-post", "blog-author", "blog-category", "editorial-profile", "product", "collection", "page"];
const out = new URL("../data/raw/", import.meta.url);
await mkdir(out, { recursive: true });

for (const model of models) {
  const results = [];
  for (let offset = 0; ; offset += 100) {
    const params = new URLSearchParams({
      apiKey,
      limit: "100",
      offset: String(offset),
      includeRefs: "false",
      cachebust: "true",
    });
    const response = await fetch(`https://cdn.builder.io/api/v3/content/${model}?${params}`);
    if (!response.ok) throw new Error(`${model}: HTTP ${response.status}`);
    const page = (await response.json()).results ?? [];
    results.push(...page);
    if (page.length < 100) break;
  }
  await writeFile(new URL(`${model}.json`, out), JSON.stringify(results, null, 2));
  console.log(model, results.length);
}
