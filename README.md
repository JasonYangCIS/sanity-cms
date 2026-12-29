# sanity-cms

A Shopify storefront with content in Sanity, rebuilt from a Builder.io + Next.js site.

| Folder | What it is |
|---|---|
| `web/` | Next.js storefront |
| `studio/` | Sanity Studio (standalone) |
| `migration/` | One-off scripts that moved the Builder.io content into Sanity |

Shopify holds products, cart, checkout and customer accounts, read through its APIs.
Sanity holds the blog, the pages, and the extra sections on product and collection pages.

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
     `_type in ["post", "author", "category", "page", "productPage", "collectionPage"]`,
     secret `SANITY_REVALIDATE_SECRET`.
   - **Shopify sign-in:** in the Customer Account API settings, add the callback URI
     `<APP_ORIGIN>/api/auth/callback`, the origin `<APP_ORIGIN>`, and the logout URI `<APP_ORIGIN>`.

To host the Studio: `cd studio && npx sanity deploy`.

## Not carried over from the Builder site

- The Builder-based blog publishing skill and validator. Length and slug rules are now
  Studio validation warnings.
- Test entries, empty pages and the unused announcement bar entry.
- Playwright end-to-end tests.
