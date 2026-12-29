# sanity-cms

A Shopify storefront with content in Sanity.

| Folder | What it is |
|---|---|
| `web/` | Next.js storefront |
| `studio/` | Sanity Studio (standalone) |

Shopify holds products, cart, checkout and customer accounts, read through its APIs.
Sanity holds the blog, the pages, and the extra sections on product and collection pages.

## Languages

The site is in English, Spanish and French, switched from the globe icon in the header.
English keeps unprefixed addresses; the others are under `/es` and `/fr`.

- **Pages and posts** have one document per language. In the Studio, open a document and use
  **Translations** to add a version. A translation keeps the English slug or handle. Where
  one is missing, the English document is shown.
- **Categories and authors** have translation fields on the same document.
- **Interface text** is in `web/src/i18n/dictionaries.ts`.
- **Product names and descriptions** come from Shopify and follow the translations set up there.
- The design system page and the Sigil Forge's frequency, hue and shape names are English only.

To add a language, update `studio/languages.ts` and `web/src/i18n/config.ts`, add its
dictionary and FAQ heading (`web/src/lib/blog/portable-text.ts`), and add it to the
markdown rewrite in `web/next.config.ts`.

## Personalization

Sanity stores the variants; the site decides on the server which one each visitor sees.

1. In the Studio, create an **Audience**. Every rule you fill in must be true: signed in or
   out, order history, cart, first or returning visit, campaign link (`utm_campaign`),
   country, date window.
2. On a page, add a **Personalized** section. Give each variant an audience and content, and
   set the content for everyone else. The first matching variant wins.
3. Preview a variant with `?previewAudience=<key>` (comma-separated for several), or
   `?previewAudience=default`.

`{firstName}` in a variant's heading or text becomes the signed-in customer's first name.
The default content is sent at once and a matching variant streams in after it. Content is
public either way, so this is not a way to restrict access.

The site sets two first-party cookies for this: `first_seen` and `campaign`. Country comes
from Vercel and is unknown locally. To add a kind of rule, extend the `audience` schema,
`web/src/lib/personalization/` and the query in `web/src/sanity/lib/page-queries.ts`.

## Visual editing

In the Studio, **Presentation** shows the site with drafts. Click any text to open its field.

It needs a token on the site, set as `SANITY_API_READ_TOKEN` in Vercel and `web/.env.local`:
create it in [Manage](https://www.sanity.io/manage) → project → API → Tokens with the
**Viewer** role. Without it the site works as before and preview stays off.

The hosted Studio previews https://sanity-cms-mauve.vercel.app and a local one previews
http://localhost:3000; set `SANITY_STUDIO_PREVIEW_URL` to change that. Product details come
from Shopify and are not editable here.

In preview, strings carry hidden characters that power the overlays. A new field that the
code compares or puts in a URL must be listed in `web/src/sanity/lib/clean.ts`.

## Run locally

`web/` uses a private package from GitHub Packages, so installing needs `GITHUB_TOKEN`
with the `read:packages` scope.

```sh
cd web && cp .env.example .env.local   # fill in the values
GITHUB_TOKEN=... npm install
npm run dev                            # http://localhost:3000

cd studio && npm install && npm run dev
```

Checks, from `web/`: `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`.
After changing a schema or a query, run `npm run typegen` in `studio/`.

## Deploy to Vercel

1. Import the repository and set **Root Directory** to `web`. Leave the install command
   unset: `web/vercel.json` scans packages with Aikido Safe Chain during install.
2. Add these environment variables:

   | Variable | Value |
   |---|---|
   | `GITHUB_TOKEN` | Token with `read:packages` |
   | `NEXT_PUBLIC_SANITY_PROJECT_ID` | `fpygimyg` |
   | `NEXT_PUBLIC_SANITY_DATASET` | `production` |
   | `APP_ORIGIN` | The site address, such as `https://example.vercel.app` |
   | `SHOPIFY_STORE_DOMAIN` | Store domain |
   | `SHOPIFY_STOREFRONT_API_TOKEN` | Storefront API token |
   | `SHOPIFY_STOREFRONT_API_VERSION` | As in your local `.env.local` |
   | `SHOPIFY_WEBHOOK_SECRET` | For Shopify product updates |
   | `SANITY_REVALIDATE_SECRET` | A long random value |
   | `SHOPIFY_CUSTOMER_ACCOUNT_API_URL` | `https://shopify.com/<shop_id>` |
   | `SHOPIFY_CUSTOMER_ACCOUNT_CLIENT_ID` | Customer Account API client |
   | `SHOPIFY_CUSTOMER_ACCOUNT_REDIRECT_URI` | `<APP_ORIGIN>/api/auth/callback` |
   | `SESSION_SECRET` | `openssl rand -hex 32` |

3. Once you know the site address:
   - **Sanity CORS:** `cd studio && npx sanity cors add <APP_ORIGIN> --no-credentials`
   - **Sanity webhook** (Manage → API → Webhooks): URL `<APP_ORIGIN>/api/webhooks/sanity`,
     dataset `production`, on create, update and delete, filter
     `_type in ["post", "author", "category", "page", "productPage", "collectionPage", "audience"]`,
     secret `SANITY_REVALIDATE_SECRET`.
   - **Shopify sign-in:** in the Customer Account API settings, add the callback URI
     `<APP_ORIGIN>/api/auth/callback`, the origin `<APP_ORIGIN>`, and the logout URI `<APP_ORIGIN>`.

The Studio is hosted at https://jasonyang-sanity-cms.sanity.studio. To publish changes to it,
run `cd studio && npx sanity deploy`.
