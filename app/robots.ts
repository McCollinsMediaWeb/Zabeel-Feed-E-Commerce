import type { MetadataRoute } from "next";
import { getSite } from "@/lib/store";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const base = (process.env.NEXT_PUBLIC_SITE_URL || "https://zabeelfeed.com").replace(/\/$/, "");
  const site = await getSite();

  if (!site.seo.index) {
    return { rules: [{ userAgent: "*", disallow: "/" }] };
  }

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/api", "/account", "/cart", "/checkout", "/track-order", "/search"],
      },
    ],
    sitemap: `${base}/sitemap.xml`,
  };
}
