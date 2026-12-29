import path from "path";
import { fileURLToPath } from "url";
import { buildConfig } from "payload";
import { postgresAdapter } from "@payloadcms/db-postgres";
import { lexicalEditor } from "@payloadcms/richtext-lexical";
import { vercelBlobStorage } from "@payloadcms/storage-vercel-blob";
import sharp from "sharp";

import { Users } from "./cms/collections/Users";
import { Media } from "./cms/collections/Media";
import { Products } from "./cms/collections/Products";
import { Categories } from "./cms/collections/Categories";
import { Goals } from "./cms/collections/Goals";
import { Orders } from "./cms/collections/Orders";
import { Customers } from "./cms/collections/Customers";
import { Quotes } from "./cms/collections/Quotes";
import { Discounts } from "./cms/collections/Discounts";
import { Pages } from "./cms/collections/Pages";
import { Faqs } from "./cms/collections/Faqs";
import { globals } from "./cms/globals";
import { seedEndpoint } from "./cms/seed";
import { migrations } from "./cms/migrations";
import { resendEmailAdapter } from "./cms/email";

const dirname = path.dirname(fileURLToPath(import.meta.url));
// When scripts bundle this file into .cache/, point back at the project folder.
const root = path.resolve(dirname).replace(/[\\/]\.cache$/, "");

const rawDbUrl = process.env.DATABASE_URI || process.env.DATABASE_URL || process.env.POSTGRES_URL || "";
// Upgrade legacy sslmode values to verify-full to match strict libpq/pg v9 semantics.
export const databaseUrl = rawDbUrl.replace(/([?&])sslmode=(require|prefer|verify-ca)(?=&|$)/g, "$1sslmode=verify-full");

export default buildConfig({
  serverURL: process.env.NEXT_PUBLIC_SITE_URL || "",
  // Set in Vercel → Environment Variables. Local development falls back to a throwaway key.
  secret: process.env.PAYLOAD_SECRET || (process.env.VERCEL ? "" : "local-development-only"),
  admin: {
    user: Users.slug,
    meta: { titleSuffix: " · Zabeel Feed admin", icons: [{ url: "/icon.png" }] },
    theme: "light",
    components: {
      graphics: { Logo: "/cms/admin/Brand#Logo", Icon: "/cms/admin/Brand#Icon" },
      beforeNavLinks: ["/cms/admin/NavQuick#NavQuick"],
      views: {
        dashboard: { Component: "/cms/admin/Dashboard#Dashboard" },
        ordersBoard: { Component: "/cms/admin/BoardViews#OrdersBoardView", path: "/orders-board", exact: true },
        quotesBoard: { Component: "/cms/admin/BoardViews#QuotesBoardView", path: "/quotes-board", exact: true },
        translations: { Component: "/cms/admin/TranslationsView#TranslationsView", path: "/translations", exact: true },
      },
    },
    importMap: { baseDir: root },
    dateFormat: "d MMM yyyy, HH:mm",
  },
  localization: {
    locales: [
      { label: "English", code: "en" },
      { label: "Arabic", code: "ar", rtl: true },
    ],
    defaultLocale: "en",
    // Explicit fallback policy: never silently serve English values for Arabic API queries.
    fallback: false,
  },
  collections: [Orders, Quotes, Customers, Products, Categories, Goals, Discounts, Pages, Faqs, Media, Users],
  globals,
  endpoints: [seedEndpoint],
  editor: lexicalEditor(),
  email: resendEmailAdapter(),
  db: postgresAdapter({
    pool: { connectionString: databaseUrl },
    migrationDir: path.resolve(root, "cms/migrations"),
    // Disable automatic dev schema push by default so `next dev` never writes a
    // `name='dev', batch=-1` marker or mutates shared Neon / Production databases.
    // Set PAYLOAD_PUSH=true ONLY against a disposable local development database.
    push: process.env.PAYLOAD_PUSH === "true",
    // Live server: apply any pending explicit migration files on start-up.
    prodMigrations: migrations,
  }),
  sharp,
  typescript: { outputFile: path.resolve(root, "cms/payload-types.ts") },
  graphQL: { disable: true },
  cors: [process.env.NEXT_PUBLIC_SITE_URL || ""].filter(Boolean),
  plugins: [
    vercelBlobStorage({
      enabled: !!process.env.BLOB_READ_WRITE_TOKEN,
      collections: { media: true },
      token: process.env.BLOB_READ_WRITE_TOKEN || "",
      clientUploads: true,
    }),
  ],
  upload: { limits: { fileSize: 60 * 1024 * 1024 } },
});
