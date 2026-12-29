import { NextResponse, type NextRequest } from "next/server";
import { DEFAULT_LOCALE, isLocale, stripLocale } from "@/i18n/config";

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
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self' https://*.myshopify.com https://shopify.com https://shop.app",
].join("; ");

/**
 * Pages live under app/[locale]. English addresses have no prefix, so they are
 * rewritten to /en, and a typed /en address is redirected to the short form.
 */
function route(req: NextRequest): NextResponse {
  const { pathname } = req.nextUrl;
  // API routes and files (llms.txt, sitemap.xml, post.md, images) are not localized here.
  if (pathname.startsWith("/api/") || /\.[a-z0-9]+$/i.test(pathname)) return NextResponse.next();
  const prefix = pathname.split("/")[1];
  if (prefix === DEFAULT_LOCALE) {
    const url = req.nextUrl.clone();
    url.pathname = stripLocale(pathname);
    return NextResponse.redirect(url, 308);
  }
  if (isLocale(prefix)) return NextResponse.next();
  const url = req.nextUrl.clone();
  url.pathname = `/${DEFAULT_LOCALE}${pathname === "/" ? "" : pathname}`;
  return NextResponse.rewrite(url);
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
