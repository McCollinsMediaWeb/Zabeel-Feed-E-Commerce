# Zabeel Feed website and admin

Next.js 15 storefront for zabeelfeed.com with a built-in Payload CMS admin at `/admin`.
Prepared by McCollins media.

## What is inside

| Folder | What it holds |
| --- | --- |
| `app/(frontend)` | The website: pages, checkout, account, business quotes, API routes (`/api/checkout`, `/api/quote`, `/api/track`, `/api/search`, `/api/discount`, `/api/payments/ngenius/return`) |
| `app/(payload)` | The admin at `/admin` and its REST API (`/api/<collection>`) |
| `cms/` | Admin setup: collections (products, orders, quotes, customers, discounts, media, team), website globals, integrations, admin screens (dashboard, order and quote boards), database migrations |
| `components/`, `lib/` | Shared website components, catalogue, settings and data loading |
| `public/` | Images, product photos and hero videos |
| `scripts/` | Database migration step run before each build, and admin import-map tool |

The website reads products, homepage sections, menu, footer and settings from the admin. With no database connected it falls back to the built-in catalogue in `lib/products.json`.

## Run locally

1. Install Node.js 20 or newer and PostgreSQL.
2. `npm install`
3. Create `.env.local`:
   ```
   DATABASE_URI=postgres://USER:PASSWORD@localhost:5432/zabeelfeed
   PAYLOAD_SECRET=any-long-random-string
   ```
4. `npm run dev`, then open http://localhost:3000 and http://localhost:3000/admin (the first account created becomes the Admin).

## Deploy (Vercel)

Environment variables on the Vercel project:

| Variable | Source |
| --- | --- |
| `DATABASE_URL`, `DATABASE_URL_UNPOOLED` | Neon (Vercel Storage) |
| `BLOB_READ_WRITE_TOKEN` | Vercel Blob (public store) |
| `PAYLOAD_SECRET` | Random string, set once |
| `NEXT_PUBLIC_SITE_URL` | e.g. https://zabeelfeed.com |
| `NGENIUS_API_KEY` | Network International (optional, card payments) |
| `HUBSPOT_TOKEN` / `ZOHO_ACCESS_TOKEN` | CRM (optional) |
| `RESEND_API_KEY`, `MAIL_FROM` | Email alerts (optional) |
| `QUOTE_WEBHOOK_URL` | Extra webhook for quote requests (optional) |

`npm run build` applies database migrations first (`scripts/migrate.ts`), then builds Next.js. Server functions run in Frankfurt (`vercel.json`).

## Changing the admin schema

After changing a collection or global in `cms/`:

```
node scripts/run.mjs scripts/migrate-create.ts <name>   # creates a migration in cms/migrations
node scripts/run.mjs scripts/importmap.ts               # only if admin components were added
```

Commit the new files in `cms/migrations`; the next deploy applies them.

## Before launch

- Point zabeelfeed.com to Vercel, set `NEXT_PUBLIC_SITE_URL`, then tick **Allow Google to index the site** in Admin → Site settings → SEO.
- Remove `lib/products.json` fallback only if you no longer want the built-in catalogue.
