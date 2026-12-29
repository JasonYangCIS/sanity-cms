import { NextResponse, type NextRequest } from "next/server";
import { DEFAULT_LOCALE, isLocale, stripLocale } from "@/i18n/config";
import {
  CAMPAIGN_COOKIE,
  CAMPAIGN_HEADER,
  FIRST_SEEN_COOKIE,
  PREVIEW_HEADER,
} from "@/lib/personalization/signals";

/** Security headers for every page. */

const isDev = process.env.NODE_ENV !== "production";

const CSP = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://cdn.shopify.com https://cdn.sanity.io",
  "font-src 'self' data:",
  // api.sanity.io is the live-update stream used by <SanityLive />.
  `connect-src 'self' https://*.api.sanity.io https://*.apicdn.sanity.io${isDev ? " ws: wss:" : ""}`,
  // The Studio's Presentation tool shows the site in a frame.
  `frame-ancestors 'self' https://jasonyang-sanity-cms.sanity.studio https://www.sanity.io${isDev ? " http://localhost:3333" : ""}`,
  "base-uri 'self'",
  "form-action 'self' https://*.myshopify.com https://shopify.com https://shop.app",
].join("; ");

/**
 * Pages live under app/[locale]. English addresses have no prefix, so they are
 * rewritten to /en, and a typed /en address is redirected to the short form.
 */
function route(req: NextRequest): NextResponse {
  const { pathname, searchParams } = req.nextUrl;
  // API routes and files (llms.txt, sitemap.xml, post.md, images) are not localized here.
  if (pathname.startsWith("/api/") || /\.[a-z0-9]+$/i.test(pathname)) return NextResponse.next();
  const prefix = pathname.split("/")[1];
  if (prefix === DEFAULT_LOCALE) {
    const url = req.nextUrl.clone();
    url.pathname = stripLocale(pathname);
    return NextResponse.redirect(url, 308);
  }

  // What this request says about the visitor, for personalized sections. The
  // headers are overwritten so that a client cannot send its own.
  const headers = new Headers(req.headers);
  const campaign = searchParams.get("utm_campaign")?.slice(0, 80);
  const preview = searchParams.get("previewAudience")?.slice(0, 200);
  for (const [name, value] of [[CAMPAIGN_HEADER, campaign], [PREVIEW_HEADER, preview]] as const) {
    if (value) headers.set(name, encodeURIComponent(value));
    else headers.delete(name);
  }

  let res: NextResponse;
  if (isLocale(prefix)) res = NextResponse.next({ request: { headers } });
  else {
    const url = req.nextUrl.clone();
    url.pathname = `/${DEFAULT_LOCALE}${pathname === "/" ? "" : pathname}`;
    res = NextResponse.rewrite(url, { request: { headers } });
  }

  const cookie = { httpOnly: true, sameSite: "lax", secure: !isDev, path: "/" } as const;
  if (campaign) res.cookies.set(CAMPAIGN_COOKIE, campaign, { ...cookie, maxAge: 60 * 60 * 24 * 30 });
  if (!req.cookies.has(FIRST_SEEN_COOKIE)) {
    res.cookies.set(FIRST_SEEN_COOKIE, String(Date.now()), { ...cookie, maxAge: 60 * 60 * 24 * 365 });
  }
  return res;
}

export function proxy(req: NextRequest) {
  const res = route(req);
  res.headers.set("Content-Security-Policy", CSP);
  res.headers.set("Strict-Transport-Security", "max-age=63072000; includeSubDomains; preload");
  res.headers.set("X-Content-Type-Options", "nosniff");
  res.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  res.headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  return res;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
