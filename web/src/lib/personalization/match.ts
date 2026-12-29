/** An audience's rules as stored in Sanity. An empty rule is ignored. */
export interface Audience {
  key: string | null;
  signedIn?: string | null;
  orderHistory?: string | null;
  cart?: string | null;
  visitor?: string | null;
  campaign?: string | null;
  countries?: string[] | null;
  startsAt?: string | null;
  endsAt?: string | null;
}

/** What is known about this request. `null` means unknown, which matches no rule. */
export interface VisitorContext {
  signedIn: boolean;
  hasOrders: boolean | null;
  hasCartItems: boolean | null;
  returning: boolean;
  campaign: string | null;
  country: string | null;
  now: number;
}

export function matchesAudience(audience: Audience, context: VisitorContext): boolean {
  const { signedIn, orderHistory, cart, visitor, campaign, countries, startsAt, endsAt } = audience;
  if (signedIn && context.signedIn !== (signedIn === "yes")) return false;
  if (orderHistory && context.hasOrders !== (orderHistory === "some")) return false;
  if (cart && context.hasCartItems !== (cart === "filled")) return false;
  if (visitor && context.returning !== (visitor === "returning")) return false;
  if (campaign && context.campaign?.toLowerCase() !== campaign.toLowerCase()) return false;
  if (countries?.length && !countries.includes(context.country ?? "")) return false;
  if (startsAt && context.now < Date.parse(startsAt)) return false;
  if (endsAt && context.now > Date.parse(endsAt)) return false;
  return true;
}

/** Variants are in priority order. */
export function findVariant<T extends { audience: Audience | null }>(
  variants: T[],
  context: VisitorContext,
): T | null {
  return variants.find((v) => v.audience && matchesAudience(v.audience, context)) ?? null;
}

const TOKEN = /([,\s]*)\{firstName\}/g;

/** Fills {firstName} in text fields. Without a name, the token and its comma are dropped. */
export function personalizeText<T extends object>(section: T, firstName: string | null): T {
  return Object.fromEntries(
    Object.entries(section).map(([key, value]) => [
      key,
      typeof value === "string"
        ? value.replace(TOKEN, (_, before: string) => (firstName ? `${before}${firstName}` : ""))
        : value,
    ]),
  ) as T;
}
