# sanity-cms

A headless snowboard storefront: content in Sanity, commerce in Shopify, rendered with Next.js.

- **Site:** https://sanity-cms-mauve.vercel.app
- **Studio:** https://jasonyang-sanity-cms.sanity.studio

## Features

- **Commerce:** product and collection pages, search, sort and filters, cart, discount codes,
  Shopify checkout, wishlist, customer sign-in and order history.
- **Content:** blog with categories and tags, and pages built from reusable sections.
- **Localization:** English, Spanish and French.
- **Personalization:** page sections that change with the visitor.
- **Visual editing:** preview drafts in the Studio and click text to edit it.
- **SEO:** metadata, hreflang, JSON-LD, sitemap, `llms.txt`, and a markdown copy of each post
  (add `.md` to its address).

## Tech stack

| Area | Used |
|---|---|
| Frontend | Next.js 16 (App Router, Cache Components), React 19, TypeScript |
| Styling | Tailwind CSS 4, SCSS modules, `@jasonyangcis/core-ui` |
| Content | Sanity Studio 7, `next-sanity` with live updates, GROQ, TypeGen |
| Commerce | Shopify Storefront and Customer Account APIs |
| Testing | Vitest, Testing Library |
| Hosting | Vercel (Node 24), Sanity-hosted Studio |

## Layout

| Folder | What it is |
|---|---|
| `web/` | Next.js storefront |
| `studio/` | Sanity Studio and content schemas |

Shopify owns products, cart, checkout and customers. Sanity owns the blog, pages, audiences,
and the extra sections on product and collection pages.

## Publishing and scheduling

**Publish** in the Studio puts a document live. Pages and posts publish one language at a
time; category and author translations publish with their document.

To schedule content, add the documents to a release under **Releases** and set its time.
A release holds a full copy of each document and replaces the live one, so edits published
after copying are overwritten unless you make them in the release too.

## Visual editing

In the Studio, **Presentation** shows the site with drafts. Click any text to open its field.

It needs a token on the site, set as `SANITY_API_READ_TOKEN` in Vercel and `web/.env.local`:
create it in [Manage](https://www.sanity.io/manage) → project → API → Tokens with the
**Viewer** role. Without it the site works as before and preview stays off.

The hosted Studio previews https://sanity-cms-mauve.vercel.app and a local one previews
http://localhost:3000; set `SANITY_STUDIO_PREVIEW_URL` to change that. Product details come
from Shopify and are not editable here.

Click-to-edit links go to the hosted Studio (`http://localhost:3333` in development). If the
Studio moves, set `NEXT_PUBLIC_SANITY_STUDIO_URL` on the site.

In preview, strings carry hidden characters that power the overlays. A new field that the
code compares or puts in a URL must be listed in `web/src/sanity/lib/clean.ts`.

## Run locally

Needs Node 24 and, for the private `core-ui` package, a `GITHUB_TOKEN` with `read:packages`.

```sh
cd web && cp .env.example .env.local   # fill in the values
GITHUB_TOKEN=... npm install
npm run dev                            # http://localhost:3000

cd studio && npm install && npm run dev   # http://localhost:3333
```

Checks, from `web/`: `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`.
After changing a schema or query, run `npm run typegen` in `studio/`. Publish Studio changes
with `npx sanity deploy`.

## Localization

English addresses have no prefix; the others start with `/es` or `/fr`.

- **Pages and posts:** one document per language, added from **Translations** in the Studio.
  Translations keep the English slug. Missing ones fall back to English.
- **Categories and authors:** translation fields on the same document.
- **Interface text:** `web/src/i18n/dictionaries.ts`.
- **Products:** follow the translations set up in Shopify.
- The design system page and some Sigil Forge labels are English only.

To add a language, update `studio/languages.ts`, `web/src/i18n/config.ts` and the dictionaries,
the FAQ heading in `web/src/lib/blog/portable-text.ts`, and the markdown rewrite in
`web/next.config.ts`.

## Personalization

Create an **Audience** in the Studio (sign-in, order history, cart, new or returning visitor,
campaign, country, dates; all filled rules must be true), then add a **Personalized** section
to a page. The first matching variant wins, otherwise the default shows. `{firstName}` in
variant text becomes the signed-in customer's name.

See `/personalization` for examples. Preview any variant with `?previewAudience=<key>` or
`?previewAudience=default`. Variants are public content, not access control. The site sets
two first-party cookies for this, `first_seen` and `campaign`. Country is detected on Vercel only.

## Deploy

In Vercel, set **Root Directory** to `web` and leave the install command unset
(`web/vercel.json` scans packages with Aikido Safe Chain).

| Variable | Value |
|---|---|
| `GITHUB_TOKEN` | Token with `read:packages` |
| `NEXT_PUBLIC_SANITY_PROJECT_ID` | `fpygimyg` |
| `NEXT_PUBLIC_SANITY_DATASET` | `production` |
| `APP_ORIGIN` | The site address. Cart and canonical links depend on it |
| `SHOPIFY_STORE_DOMAIN` | Store domain |
| `SHOPIFY_STOREFRONT_API_TOKEN` | Storefront API token |
| `SHOPIFY_STOREFRONT_API_VERSION` | As in your `.env.local` |
| `SHOPIFY_WEBHOOK_SECRET` | For Shopify product updates |
| `SANITY_REVALIDATE_SECRET` | A long random value |
| `SHOPIFY_CUSTOMER_ACCOUNT_API_URL` | `https://shopify.com/<shop_id>` |
| `SHOPIFY_CUSTOMER_ACCOUNT_CLIENT_ID` | Customer Account API client |
| `SHOPIFY_CUSTOMER_ACCOUNT_REDIRECT_URI` | `<APP_ORIGIN>/api/auth/callback` |
| `SESSION_SECRET` | `openssl rand -hex 32` |
| `SANITY_API_READ_TOKEN` | Viewer token, for visual editing |

Then connect the services to the site:

- **Sanity CORS:** `cd studio && npx sanity cors add <APP_ORIGIN> --no-credentials`
- **Sanity webhook** (Manage → API → Webhooks): `<APP_ORIGIN>/api/webhooks/sanity`, dataset
  `production`, on create, update and delete, secret `SANITY_REVALIDATE_SECRET`, filter
  `_type in ["post", "author", "category", "page", "productPage", "collectionPage", "audience"]`
- **Shopify sign-in:** in the Customer Account API settings, add the callback URI
  `<APP_ORIGIN>/api/auth/callback`, and `<APP_ORIGIN>` as origin and logout URI.
