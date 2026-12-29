// Runs before every Vercel build: brings the database tables up to date.
// Production mode makes Payload apply the migration files (prodMigrations) without asking questions.
if (!(process.env.DATABASE_URI || process.env.DATABASE_URL || process.env.POSTGRES_URL)) {
  console.log("[migrate] no database connected, skipping");
  process.exit(0);
}
(process.env as Record<string, string>).NODE_ENV = "production";
// Neon: run table changes over the direct (unpooled) connection with strict SSL mode.
const unpooled = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URI || process.env.DATABASE_URL || process.env.POSTGRES_URL || "";
if (unpooled) {
  process.env.DATABASE_URI = unpooled.replace(/([?&])sslmode=(require|prefer|verify-ca)(?=&|$)/g, "$1sslmode=verify-full");
}
const { default: config } = await import("../payload.config");
const { getPayload } = await import("payload");
await getPayload({ config: await config });
console.log("[migrate] database is up to date");
process.exit(0);

export {};
