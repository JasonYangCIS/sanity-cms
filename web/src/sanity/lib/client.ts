import { createClient } from "next-sanity";

export const client = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID!,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET!,
  apiVersion: "2026-12-29",
  useCdn: true,
  perspective: "published",
  // Where a click on previewed text leads. Only used when `stega` is on.
  stega: {
    studioUrl:
      process.env.NEXT_PUBLIC_SANITY_STUDIO_URL ??
      (process.env.NODE_ENV === "production"
        ? "https://jasonyang-sanity-cms.sanity.studio"
        : "http://localhost:3333"),
  },
});
