import type { Metadata } from "next";
import { packSize, summary, type Product } from "./shop-utils";
import type { Site } from "./site";
import { localeHref, type Lang } from "./i18n";

export function siteOrigin(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || "https://zabeelfeed.com").replace(/\/$/, "");
}

export function absUrl(pathOrUrl: string): string {
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  const p = pathOrUrl.startsWith("/") ? pathOrUrl : `/${pathOrUrl}`;
  return `${siteOrigin()}${p}`;
}

/**
 * Generates route-specific canonical URL and conditional hreflang alternates.
 * Only emits en / ar / x-default hreflang when a genuine Arabic translation exists
 * (`hasArabic === true`) so untranslated fallback pages are never advertised as Arabic.
 */
export function pageAlternates(path: string, lang: Lang, hasArabic = false): Metadata["alternates"] {
  const enPath = localeHref("en", path);
  const arPath = localeHref("ar", path);
  const canonical = absUrl(lang === "ar" ? arPath : enPath);
  if (!hasArabic) return { canonical };
  return {
    canonical,
    languages: {
      en: absUrl(enPath),
      ar: absUrl(arPath),
      "x-default": absUrl(enPath),
    },
  };
}

/** Safe JSON-LD serializer preventing script-tag breakout. */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

function parseWeight(pack: string | null): { value: number; unitCode: string } | undefined {
  if (!pack) return undefined;
  const m = pack.match(/^(\d+(?:[.,]\d+)?)\s*(kg|g|ml|l)\b/i);
  if (!m) return undefined;
  const value = Number(m[1]!.replace(",", "."));
  if (!Number.isFinite(value) || value <= 0) return undefined;
  const u = m[2]!.toLowerCase();
  const unitCode = u === "kg" ? "KGM" : u === "g" ? "GRM" : u === "ml" ? "MLT" : "LTR";
  return { value, unitCode };
}

export function organizationJsonLd(site: Site) {
  const origin = siteOrigin();
  const sameAs = [site.contact.instagram, site.contact.facebook].filter(Boolean);
  const addrLines = site.contact.address;
  return {
    "@context": "https://schema.org",
    "@type": ["Organization", "LocalBusiness"],
    "@id": `${origin}/#organization`,
    name: site.footer.copyright || "Zabeel Feed",
    url: origin,
    logo: absUrl(site.logo),
    image: absUrl(site.seo.image || site.logo),
    telephone: site.contact.phone,
    email: site.contact.email,
    foundingDate: "1985",
    parentOrganization: {
      "@type": "Organization",
      name: "Dubai Racing Club",
    },
    address: {
      "@type": "PostalAddress",
      streetAddress: addrLines.slice(0, -1).join(", ") || addrLines[0],
      addressLocality: "Dubai",
      addressCountry: "AE",
    },
    ...(site.contact.hours.length ? { openingHours: site.contact.hours } : {}),
    ...(sameAs.length ? { sameAs } : {}),
  };
}

export function productJsonLd(p: Product, categoryTitle?: string, lang: Lang = "en") {
  const url = absUrl(localeHref(lang, `/product/${p.slug}`));
  const inStock = p.inStock !== false && (typeof p.stockQty !== "number" || p.stockQty > 0);
  const availability = inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock";
  const weight = parseWeight(p.copy?.packs?.[0] ?? packSize(p));

  let offers: Record<string, unknown> | undefined;
  if (p.purchasable) {
    if (p.variations && p.variations.length > 1) {
      const prices = p.variations.map((v) => Number(v.price)).filter((n) => Number.isFinite(n) && n > 0);
      if (prices.length) {
        offers = {
          "@type": "AggregateOffer",
          url,
          priceCurrency: "AED",
          lowPrice: Math.min(...prices),
          highPrice: Math.max(...prices),
          offerCount: p.variations.length,
          availability,
        };
      }
    } else if (p.price > 0) {
      offers = {
        "@type": "Offer",
        url,
        priceCurrency: "AED",
        price: p.price,
        availability,
      };
    }
  }

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    url,
    image: p.images.map((i) => absUrl(i)),
    description: p.copy?.lede || summary(p),
    ...(p.sku ? { sku: p.sku } : {}),
    ...(categoryTitle ? { category: categoryTitle } : {}),
    ...(weight ? { weight: { "@type": "QuantitativeValue", value: weight.value, unitCode: weight.unitCode } } : {}),
    brand: { "@type": "Brand", name: "Zabeel Feed" },
    ...(offers ? { offers } : {}),
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[], lang: Lang = "en") {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: absUrl(localeHref(lang, item.path)),
    })),
  };
}

export function faqJsonLd(faqs: [string, string][]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs
      .filter(([q, a]) => q.trim() && a.trim())
      .map(([q, a]) => ({
        "@type": "Question",
        name: q,
        acceptedAnswer: {
          "@type": "Answer",
          text: a,
        },
      })),
  };
}
