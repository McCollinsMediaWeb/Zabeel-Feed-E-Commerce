import type { Metadata, Viewport } from "next";
import "@fontsource-variable/inter";
import "@fontsource/playfair-display/400-italic.css";
import "@fontsource/playfair-display/500-italic.css";
import "./globals.css";
import Link from "next/link";
import { headers, cookies } from "next/headers";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import CartDrawer from "@/components/CartDrawer";
import FloatingActions from "@/components/FloatingActions";
import { JsonLd } from "@/components/JsonLd";
import { CartProvider } from "@/components/cart";
import { SiteProvider, type Menu } from "@/components/site";
import { getCatalog, getSite } from "@/lib/store";
import { organizationJsonLd } from "@/lib/seo";
import type { Lang } from "@/lib/i18n";

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSite();
  return {
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://zabeelfeed.com"),
    title: { default: site.seo.title, template: "%s | Zabeel Feed" },
    description: site.seo.description,
    openGraph: { images: [site.seo.image ?? "/img/hero-poster.jpg"], title: site.seo.title, description: site.seo.description },
    // Controlled in Admin → Site settings → SEO ("Allow Google to index the site").
    robots: site.seo.index ? { index: true, follow: true } : { index: false, follow: false },
  };
}
export const viewport: Viewport = { themeColor: "#102e30" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [site, cat, hdrs, cks] = await Promise.all([getSite(), getCatalog(), headers(), cookies()]);
  const lang: Lang = hdrs.get("x-zf-lang") === "ar" || cks.get("zf_lang")?.value === "ar" ? "ar" : "en";
  // Note: x-zf-lang always takes precedence when explicitly on /ar or non-/ar routes.
  const activeLang: Lang = hdrs.get("x-zf-lang") === "ar" ? "ar" : hdrs.get("x-zf-lang") === "en" ? "en" : lang;
  const menu: Menu = {
    categories: cat.categories.map((c) => ({
      slug: c.slug,
      label: c.label,
      title: c.title,
      intro: c.intro,
      menuLine: c.menuLine,
      image: c.image,
      count: cat.productsFor(c.base).length,
      groups: c.groups.map((g) => ({ slug: g.slug, label: g.label, items: g.items.map((l) => ({ slug: l.slug, label: l.label })) })),
    })),
    goalGroups: cat.goalGroups,
    goals: cat.liveGoals.map((g) => ({ slug: g.slug, label: g.label, group: g.group })),
  };
  const c = site.colors;
  const theme = `html:root{--color-teal:${c.teal};--color-aqua:${c.aqua};--color-navy:${c.navy};--color-ink:${c.ink};--color-mist:${c.mist};--logo-h-m:${site.logoH.m}px;--logo-h-d:${site.logoH.d}px}`;
  return (
    <html lang={activeLang} dir={activeLang === "ar" ? "rtl" : "ltr"} data-anim={site.animations}>
      <head>
        <style dangerouslySetInnerHTML={{ __html: theme }} />
      </head>
      <body id="top">
        <JsonLd data={organizationJsonLd(site)} />
        <SiteProvider site={site} menu={menu} lang={activeLang}>
          <CartProvider>
            {site.announcement && (
              <div className="relative z-[60] bg-navy px-4 py-2 text-center text-[13px] text-white">
                {site.announcement.url ? (
                  <Link href={site.announcement.url} className="underline-offset-4 hover:underline">
                    {site.announcement.text}
                  </Link>
                ) : (
                  site.announcement.text
                )}
              </div>
            )}
            <Header />
            <main>{children}</main>
            <Footer />
            <FloatingActions />
            <CartDrawer />
          </CartProvider>
        </SiteProvider>
      </body>
    </html>
  );
}
