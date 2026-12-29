import type { MetadataRoute } from "next";
import { getCatalog, getCustomPageSlugs, getSite } from "@/lib/store";

const STATIC_PATHS = [
  "",
  "/shop",
  "/goal",
  "/about",
  "/our-brand",
  "/services",
  "/business",
  "/media",
  "/faqs",
  "/contact",
  "/delivery-shipping",
  "/refund-returns",
  "/privacy",
  "/terms",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const site = await getSite();
  if (!site.seo.index) return [];

  const base = (process.env.NEXT_PUBLIC_SITE_URL || "https://zabeelfeed.com").replace(/\/$/, "");
  const cat = await getCatalog();
  const now = new Date();

  const entries: MetadataRoute.Sitemap = STATIC_PATHS.map((path) => ({
    url: `${base}${path}`,
    lastModified: now,
    changeFrequency: path === "" || path === "/shop" ? "weekly" : "monthly",
    priority: path === "" ? 1 : path === "/shop" ? 0.9 : 0.6,
  }));

  for (const c of cat.categories) {
    entries.push({ url: `${base}/shop/${c.slug}`, lastModified: now, changeFrequency: "weekly", priority: 0.8 });
    for (const g of c.groups) {
      for (const l of g.items) {
        entries.push({ url: `${base}/shop/${c.slug}/${l.slug}`, lastModified: now, changeFrequency: "weekly", priority: 0.7 });
      }
    }
  }

  for (const g of cat.liveGoals) {
    entries.push({ url: `${base}/goal/${g.slug}`, lastModified: now, changeFrequency: "weekly", priority: 0.7 });
  }

  for (const p of cat.products) {
    entries.push({ url: `${base}/product/${p.slug}`, lastModified: now, changeFrequency: "weekly", priority: 0.8 });
  }

  for (const slug of await getCustomPageSlugs()) {
    entries.push({ url: `${base}/${slug}`, lastModified: now, changeFrequency: "monthly", priority: 0.6 });
  }

  return entries;
}
