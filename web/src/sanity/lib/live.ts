import { cookies, draftMode } from "next/headers";
import { defineLive, resolvePerspectiveFromCookies, type LivePerspective } from "next-sanity/live";
import { client } from "./client";

/** A Viewer token. Without it the site serves published content and preview is off. */
export const readToken = process.env.SANITY_API_READ_TOKEN;

// The browser only receives the token while draft mode is on, which needs a
// secret that the Studio creates.
const live = defineLive({
  client,
  serverToken: readToken || false,
  browserToken: readToken || false,
  strict: true,
});

export const { SanityLive } = live;

/** Shared by every Sanity read, so the publish webhook can expire them all. */
export const SANITY_CACHE_TAG = "sanity";

// Live updates only reach the cache while someone has the site open. The tag covers the rest.
export const sanityFetch = ((options) =>
  live.sanityFetch({ ...options, tags: [SANITY_CACHE_TAG] })) as typeof live.sanityFetch;

export interface FetchOptions {
  perspective: LivePerspective;
  stega: boolean;
}

export const PUBLISHED: FetchOptions = { perspective: "published", stega: false };

/**
 * What this request should read. Call it outside "use cache" and pass the result
 * in. Not for generateStaticParams, which has no request: pass PUBLISHED there.
 * Pass `stega: false` for metadata and anything else that is not visible text.
 */
export async function requestFetchOptions(stega = true): Promise<FetchOptions> {
  if (!readToken || !(await draftMode()).isEnabled) return PUBLISHED;
  const perspective = await resolvePerspectiveFromCookies({ cookies: await cookies() });
  return { perspective: perspective ?? "drafts", stega };
}
