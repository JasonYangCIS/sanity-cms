import { defineLive } from "next-sanity/live";
import { client } from "./client";

// Published content on a public dataset, so no token is needed.
export const { sanityFetch, SanityLive } = defineLive({
  client,
  serverToken: false,
  browserToken: false,
});
