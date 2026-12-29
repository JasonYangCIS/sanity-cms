import type { NextConfig } from "next";
import { sanity } from "next-sanity/live/cache-life";

const nextConfig: NextConfig = {
  cacheComponents: true,
  // Sanity Live handles revalidation, so cached entries can live long.
  cacheLife: { default: sanity },
  async rewrites() {
    return {
      beforeFiles: [
        { source: "/blog/:slug.md", destination: "/api/blog-markdown/en/:slug" },
        { source: "/:locale(es|fr)/blog/:slug.md", destination: "/api/blog-markdown/:locale/:slug" },
      ],
      afterFiles: [],
      fallback: [],
    };
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "cdn.sanity.io" },
      { protocol: "https", hostname: "cdn.shopify.com" },
    ],
  },
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
