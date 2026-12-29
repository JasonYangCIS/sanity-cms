import "server-only";
import { cache } from "react";
import { cookies, headers } from "next/headers";
import { connection } from "next/server";
import { customerFetch } from "@/lib/auth/customer-token";
import { COOKIE_NAMES, decryptSession } from "@/lib/auth/session";
import { getCart } from "@/lib/shopify/cart";
import { CUSTOMER_ORDERS, CUSTOMER_PROFILE } from "@/lib/shopify/queries/customer";
import { findVariant, type Audience, type VisitorContext } from "./match";
import { CAMPAIGN_COOKIE, CAMPAIGN_HEADER, FIRST_SEEN_COOKIE, PREVIEW_HEADER } from "./signals";

const RETURNING_AFTER_MS = 30 * 60 * 1000;

// The lookups below run at most once per request, and only when an audience needs them.
const getAccessToken = cache(async (): Promise<{ signedIn: boolean; token: string | null }> => {
  const value = (await cookies()).get(COOKIE_NAMES.session)?.value;
  const none = { signedIn: false, token: null };
  if (!value) return none;
  try {
    const session = await decryptSession(value);
    if (!session?.accessToken) return none;
    const fresh = !session.expiresAt || session.expiresAt > Date.now() / 1000;
    // A server component cannot save a refreshed token, so an expired one is only
    // evidence of being signed in; /api/customer refreshes it.
    return { signedIn: fresh || Boolean(session.refreshToken), token: fresh ? session.accessToken : null };
  } catch {
    return none;
  }
});

const getFirstName = cache(async () => {
  const { token } = await getAccessToken();
  if (!token) return null;
  try {
    const data = await customerFetch<{ customer: { firstName: string | null } }>(token, CUSTOMER_PROFILE);
    return data.customer.firstName;
  } catch {
    return null;
  }
});

const getHasOrders = cache(async () => {
  const { token } = await getAccessToken();
  if (!token) return null;
  try {
    const data = await customerFetch<{ customer: { orders: { edges: unknown[] } } }>(token, CUSTOMER_ORDERS, {
      first: 1,
    });
    return data.customer.orders.edges.length > 0;
  } catch {
    return null;
  }
});

const getHasCartItems = cache(async () => {
  const cartId = (await cookies()).get(COOKIE_NAMES.cartId)?.value;
  if (!cartId) return false;
  try {
    return ((await getCart(cartId))?.totalQuantity ?? 0) > 0;
  } catch {
    return null;
  }
});

export async function chooseVariant<T extends { audience: Audience | null }>(
  variants: T[],
): Promise<{ variant: T | null; firstName: string | null }> {
  // Variants depend on the current time, so they are only chosen for a real request.
  await connection();
  const [jar, head] = await Promise.all([cookies(), headers()]);

  // ?previewAudience=key shows that variant to anyone; "default" shows the default.
  // All content is public, so this reveals nothing.
  const preview = head.get(PREVIEW_HEADER);
  if (preview) {
    const keys = decodeURIComponent(preview).split(",");
    const variant = variants.find((v) => v.audience?.key && keys.includes(v.audience.key)) ?? null;
    return { variant, firstName: variant ? await getFirstName() : null };
  }

  const needs = (rule: keyof Audience) => variants.some((v) => v.audience?.[rule]);
  const { signedIn } = await getAccessToken();
  const firstSeen = Number(jar.get(FIRST_SEEN_COOKIE)?.value);
  const campaign = head.get(CAMPAIGN_HEADER);
  const context: VisitorContext = {
    signedIn,
    hasOrders: needs("orderHistory") ? await getHasOrders() : null,
    hasCartItems: needs("cart") ? await getHasCartItems() : null,
    returning: firstSeen > 0 && Date.now() - firstSeen > RETURNING_AFTER_MS,
    campaign: campaign ? decodeURIComponent(campaign) : (jar.get(CAMPAIGN_COOKIE)?.value ?? null),
    // Set by Vercel; absent in local development.
    country: head.get("x-vercel-ip-country"),
    now: Date.now(),
  };
  const variant = findVariant(variants, context);
  return { variant, firstName: variant && signedIn ? await getFirstName() : null };
}
