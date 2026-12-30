import type { MetadataRoute } from "next";
import { getArabicAvailability, getCatalog, getCustomPageSlugs, getSite } from "@/lib/store";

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
  const site = await getSite("en");
  if (!site.seo.index) return [];

  const base = (process.env.NEXT_PUBLIC_SITE_URL || "https://zabeelfeed.com").replace(/\/$/, "");
  const [cat, ar, customSlugs] = await Promise.all([getCatalog("en"), getArabicAvailability(), getCustomPageSlugs()]);
  const arPages = new Set(ar.pages);
  const arCats = new Set(ar.categories);
  const arGoals = new Set(ar.goals);
  const arProds = new Set(ar.products);
  const now = new Date();

  const entries: MetadataRoute.Sitemap = [];
  const pushUrl = (path: string, changeFrequency: "weekly" | "monthly", priority: number, hasAr: boolean) => {
    const enUrl = `${base}${path}`;
    const arUrl = `${base}${path === "" ? "/ar" : `/ar${path}`}`;
    const alternates = hasAr ? { languages: { en: enUrl, ar: arUrl, "x-default": enUrl } } : undefined;
    entries.push({ url: enUrl, lastModified: now, changeFrequency, priority, ...(alternates ? { alternates } : {}) });
    if (hasAr) {
      entries.push({ url: arUrl, lastModified: now, changeFrequency, priority, alternates });
    }
  };

  for (const path of STATIC_PATHS) {
    const slug = path === "" ? "home" : path.slice(1);
    const hasAr = slug === "home" ? ar.home : slug === "faqs" ? ar.faqs : arPages.has(slug);
    pushUrl(path, path === "" || path === "/shop" ? "weekly" : "monthly", path === "" ? 1 : path === "/shop" ? 0.9 : 0.6, hasAr);
  }

  for (const c of cat.categories) {
    const hasAr = arCats.has(c.slug);
    pushUrl(`/shop/${c.slug}`, "weekly", 0.8, hasAr);
    for (const g of c.groups) {
      for (const l of g.items) {
        pushUrl(`/shop/${c.slug}/${l.slug}`, "weekly", 0.7, hasAr);
      }
    }
  }

  for (const g of cat.liveGoals) {
    pushUrl(`/goal/${g.slug}`, "weekly", 0.7, arGoals.has(g.slug));
  }

  for (const p of cat.products) {
    pushUrl(`/product/${p.slug}`, "weekly", 0.8, arProds.has(p.slug));
  }

  for (const slug of customSlugs) {
    pushUrl(`/${slug}`, "monthly", 0.6, arPages.has(slug));
  }

  return entries;
}
