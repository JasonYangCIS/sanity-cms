import { defineLive } from "next-sanity/live";
import { client } from "./client";

// Published content on a public dataset, so no token is needed.
const live = defineLive({
  client,
  serverToken: false,
  browserToken: false,
});

export const { SanityLive } = live;

/** Shared by every Sanity read, so the publish webhook can expire them all. */
export const SANITY_CACHE_TAG = "sanity";

// Live updates only reach the cache while someone has the site open. The tag covers the rest.
export const sanityFetch = ((options) =>
  live.sanityFetch({ ...options, tags: [SANITY_CACHE_TAG] })) as typeof live.sanityFetch;
