/* Server-side data for the storefront.
   Reads Payload CMS native localized records (en / ar) with fallbackLocale: false.
   Explicit fallback policy: when Arabic fields are not yet translated, falls back
   deliberately to English and sets untranslated/missingAr so the UI can flag it. */
import { cache } from "react";
import { unstable_cache } from "next/cache";
import { buildCatalog, staticCatalog, type CatOverlay, type Goal } from "./catalog";
import type { Product } from "./shop-utils";
import { defaultSite, digits, type Site } from "./site";
import { DEFAULT_FORMS, DEFAULT_PAGES, DEFAULT_PROMOS, type DefaultPage } from "./page-defaults";
import { FAQ } from "./faq";
import type { Lang } from "./i18n";
import { getLang } from "./lang-server";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Doc = Record<string, any>;

export const hasDb = () => !!(process.env.DATABASE_URI || process.env.DATABASE_URL || process.env.POSTGRES_URL);

export async function payloadClient() {
  const { getPayload } = await import("payload");
  const config = (await import("@payload-config")).default;
  return getPayload({ config });
}

export const mediaUrl = (m: unknown): string | undefined => {
  if (!m || typeof m !== "object" || !("url" in m)) return undefined;
  const raw = (m as { url?: string | null }).url;
  if (!raw) return undefined;
  // Normalize same-origin Payload file proxy URLs to relative paths so Next.js Image Optimization
  // works on localhost, Vercel Preview URLs, and every production domain without host mismatches.
  if (raw.startsWith("http://") || raw.startsWith("https://")) {
    try {
      const u = new URL(raw);
      if (u.pathname.startsWith("/api/media/file/")) return `${u.pathname}${u.search}`;
    } catch {}
  }
  return raw;
};

const hasStr = (v: unknown): v is string => typeof v === "string" && v.trim().length > 0;
const lines = (t?: string | null) => (t ? t.split("\n").map((s) => s.trim()).filter(Boolean) : undefined);

/** Picks a localized string explicitly, recording missing Arabic fields when fallback is used. */
function pickStr(
  lang: Lang,
  key: string,
  enVal: unknown,
  arVal: unknown,
  missing: string[]
): string | undefined {
  if (lang === "ar") {
    if (hasStr(arVal)) return arVal;
    if (hasStr(enVal)) {
      missing.push(key);
      return enVal;
    }
    return undefined;
  }
  return hasStr(enVal) ? enVal : undefined;
}

/** Picks a localized array explicitly, recording missing Arabic arrays when fallback is used. */
function pickArr<T>(
  lang: Lang,
  key: string,
  enArr: T[] | undefined,
  arArr: T[] | undefined,
  missing: string[]
): T[] {
  const en = Array.isArray(enArr) ? enArr : [];
  if (lang === "ar") {
    const ar = Array.isArray(arArr) ? arArr : [];
    if (ar.length > 0) return ar;
    if (en.length > 0) missing.push(key);
    return en;
  }
  return en;
}

export function toProduct(enDoc: Doc, arDoc?: Doc | null, lang: Lang = "en"): Product {
  const missing: string[] = [];
  const d = enDoc;
  const ar = arDoc ?? {};
  const enVars = (d.variations ?? []) as Doc[];
  const arVars = (ar.variations ?? []) as Doc[];
  const uploaded = ((d.images ?? []) as unknown[]).map(mediaUrl).filter(Boolean) as string[];
  const images = uploaded.length ? uploaded : ((d.legacyImages ?? []) as Doc[]).map((x) => x.url as string);
  const price = enVars.length ? Math.min(...enVars.map((v) => Number(v.price) || 0)) : Number(d.price) || 0;
  const id = d.legacyId ?? 1_000_000 + Number(d.id);

  const name = pickStr(lang, "name", d.name, ar.name, missing) ?? d.slug;
  const lede = pickStr(lang, "lede", d.lede, ar.lede, missing);
  const short = pickStr(lang, "short", d.short, ar.short, missing) ?? "";
  const description = pickStr(lang, "description", d.description, ar.description, missing) ?? "";
  const feeding = pickStr(lang, "feeding", d.feeding, ar.feeding, missing);
  const ingredients = pickStr(lang, "ingredients", d.ingredients, ar.ingredients, missing);
  const seoTitle = pickStr(lang, "seoTitle", d.seoTitle, ar.seoTitle, missing);
  const seoDesc = pickStr(lang, "seoDesc", d.seoDesc, ar.seoDesc, missing);
  const benefits = pickArr(lang, "benefits", d.benefits as Doc[], ar.benefits as Doc[], missing);
  const specsRaw = pickArr(lang, "specs", d.specs as Doc[], ar.specs as Doc[], missing);

  return {
    id,
    slug: d.slug,
    name,
    price,
    regular: d.compareAt ?? price,
    purchasable: !d.priceOnRequest && price >= 5 && d.inStock !== false,
    type: enVars.length ? "variable" : "simple",
    cats: d.cats ?? [],
    short,
    description,
    images,
    sku: d.sku ?? "",
    inStock: d.inStock !== false,
    stockQty: typeof d.stockQty === "number" ? d.stockQty : undefined,
    attributes: [],
    variations: enVars.length
      ? enVars.map((v, i) => {
          const av = arVars.find((x) => x.id === v.id) ?? arVars[i];
          const label = pickStr(lang, `variations.${i}.label`, v.label, av?.label, missing) ?? String(v.label ?? "");
          return {
            id: v.legacyId ?? id * 100 + i,
            label,
            price: Number(v.price),
            stockQty: typeof v.stockQty === "number" ? v.stockQty : undefined,
          };
        })
      : undefined,
    copy: lede
      ? {
          lede,
          benefits: benefits.map((b) => String(b.text)),
          description,
          feeding: lines(feeding),
          ingredients: lines(ingredients),
          seoTitle,
          seoDesc,
        }
      : undefined,
    vet: !!d.vetAdvice,
    place: ((d.placements ?? []) as Doc[]).map((x) => ({ c: x.category, s: x.subcategory || undefined })),
    featured: !!d.featured,
    compareAt: d.compareAt ?? undefined,
    specs: specsRaw
      .filter((s) => s?.heading && s?.contentHtml)
      .map((s) => ({ heading: String(s.heading), contentHtml: String(s.contentHtml) })),
    untranslated: lang === "ar" && missing.length > 0,
    missingAr: lang === "ar" && missing.length > 0 ? missing : undefined,
  };
}

const toOverlay = (enDoc: Doc, arDoc: Doc | undefined, lang: Lang): CatOverlay => {
  const missing: string[] = [];
  const ar = arDoc ?? {};
  const enSubs = (enDoc.subcategories ?? []) as Doc[];
  const arSubs = (ar.subcategories ?? []) as Doc[];
  return {
    slug: enDoc.slug,
    label: pickStr(lang, "label", enDoc.label, ar.label, missing),
    title: pickStr(lang, "title", enDoc.title, ar.title, missing),
    menuLine: pickStr(lang, "menuLine", enDoc.menuLine, ar.menuLine, missing),
    intro: pickStr(lang, "intro", enDoc.intro, ar.intro, missing),
    seoTitle: pickStr(lang, "seoTitle", enDoc.seoTitle, ar.seoTitle, missing),
    seoDesc: pickStr(lang, "seoDesc", enDoc.seoDesc, ar.seoDesc, missing),
    image: mediaUrl(enDoc.image),
    hidden: !!enDoc.hidden,
    order: enDoc.order ?? undefined,
    subcategories: enSubs.map((s, i) => {
      const as = arSubs.find((x) => x.id === s.id) ?? arSubs[i];
      return {
        slug: s.slug,
        label: pickStr(lang, `sub.${s.slug}.label`, s.label, as?.label, missing),
        intro: pickStr(lang, `sub.${s.slug}.intro`, s.intro, as?.intro, missing),
        seoTitle: pickStr(lang, `sub.${s.slug}.seoTitle`, s.seoTitle, as?.seoTitle, missing),
        hidden: !!s.hidden,
        group: pickStr(lang, `sub.${s.slug}.group`, s.group, as?.group, missing),
      };
    }),
  };
};

/* ------------------------------ catalogue ------------------------------ */
const loadCatalogCached = unstable_cache(
  async (lang: Lang) => {
    const payload = await payloadClient();
    const [pEn, cEn, gEn] = await Promise.all([
      payload.find({ collection: "products", locale: "en", fallbackLocale: false, where: { status: { equals: "published" } }, limit: 5000, depth: 1, overrideAccess: true, sort: "name" }),
      payload.find({ collection: "categories", locale: "en", fallbackLocale: false, limit: 500, depth: 1, overrideAccess: true, sort: "order" }),
      payload.find({ collection: "goals", locale: "en", fallbackLocale: false, where: { hidden: { not_equals: true } }, limit: 500, depth: 0, overrideAccess: true, sort: "order" }).catch(() => ({ docs: [] })),
    ]);
    if (pEn.totalDocs === 0 && gEn.docs.length === 0) return null;

    let arProdMap = new Map<string | number, Doc>();
    let arCatMap = new Map<string | number, Doc>();
    let arGoalMap = new Map<string | number, Doc>();
    if (lang === "ar") {
      const [pAr, cAr, gAr] = await Promise.all([
        payload.find({ collection: "products", locale: "ar", fallbackLocale: false, where: { status: { equals: "published" } }, limit: 5000, depth: 0, overrideAccess: true }),
        payload.find({ collection: "categories", locale: "ar", fallbackLocale: false, limit: 500, depth: 0, overrideAccess: true }),
        payload.find({ collection: "goals", locale: "ar", fallbackLocale: false, where: { hidden: { not_equals: true } }, limit: 500, depth: 0, overrideAccess: true }).catch(() => ({ docs: [] })),
      ]);
      arProdMap = new Map((pAr.docs as Doc[]).map((d) => [d.id, d]));
      arCatMap = new Map((cAr.docs as Doc[]).map((d) => [d.id, d]));
      arGoalMap = new Map((gAr.docs as Doc[]).map((d) => [d.id, d]));
    }

    const products =
      pEn.totalDocs > 0
        ? (pEn.docs as Doc[]).map((d) => toProduct(d, arProdMap.get(d.id), lang))
        : staticCatalog.products;
    const goalList: Goal[] = (gEn.docs as Doc[]).map((x) => {
      const ar = arGoalMap.get(x.id) ?? {};
      const missing: string[] = [];
      return {
        slug: x.slug,
        group: pickStr(lang, "group", x.group, ar.group, missing) ?? String(x.group ?? ""),
        label: pickStr(lang, "label", x.label, ar.label, missing) ?? String(x.label ?? ""),
        blurb: pickStr(lang, "blurb", x.blurb, ar.blurb, missing) ?? "",
        seoTitle: pickStr(lang, "seoTitle", x.seoTitle, ar.seoTitle, missing),
        match: {
          cats: Array.isArray(x.matchTags) && x.matchTags.length ? x.matchTags : undefined,
          names: Array.isArray(x.matchNames) && x.matchNames.length ? x.matchNames : undefined,
          nameIncludes: Array.isArray(x.matchNameIncludes) && x.matchNameIncludes.length ? x.matchNameIncludes : undefined,
        },
      };
    });
    return {
      products,
      overlay: (cEn.docs as Doc[]).map((d) => toOverlay(d, arCatMap.get(d.id), lang)),
      goalList,
    };
  },
  ["catalog-v3"],
  { tags: ["catalog"], revalidate: 3600 }
);

async function loadCatalog(lang: Lang) {
  if (!hasDb()) return null;
  try {
    return await loadCatalogCached(lang);
  } catch (e) {
    console.error("[store] catalogue fallback:", (e as Error).message);
    return null;
  }
}

export const getCatalog = cache(async (explicitLang?: Lang) => {
  const lang = explicitLang ?? (await getLang());
  const d = await loadCatalog(lang);
  return d ? buildCatalog(d.products, d.overlay, d.goalList) : staticCatalog;
});

/* -------------------------------- site -------------------------------- */
const loadSiteCached = unstable_cache(
  async (lang: Lang): Promise<Site> => {
    const payload = await payloadClient();
      const [sEn, hEn, fEn, i, faqEnRes] = (await Promise.all([
        payload.findGlobal({ slug: "settings", locale: "en", fallbackLocale: false, depth: 1, overrideAccess: true }),
        payload.findGlobal({ slug: "header", locale: "en", fallbackLocale: false, overrideAccess: true }),
        payload.findGlobal({ slug: "footer", locale: "en", fallbackLocale: false, depth: 1, overrideAccess: true }),
        payload.findGlobal({ slug: "integrations", overrideAccess: true }),
        payload.find({ collection: "faqs", locale: "en", fallbackLocale: false, where: { hidden: { not_equals: true } }, sort: "order", limit: 500, depth: 0, overrideAccess: true }).catch(() => ({ docs: [] })),
      ])) as [Doc, Doc, Doc, Doc, { docs: Doc[] }];

      let sAr: Doc = {}, hAr: Doc = {}, fAr: Doc = {};
      let faqArMap = new Map<string | number, Doc>();
      if (lang === "ar") {
        const [sA, hA, fA, faqArRes] = (await Promise.all([
          payload.findGlobal({ slug: "settings", locale: "ar", fallbackLocale: false, depth: 0, overrideAccess: true }),
          payload.findGlobal({ slug: "header", locale: "ar", fallbackLocale: false, overrideAccess: true }),
          payload.findGlobal({ slug: "footer", locale: "ar", fallbackLocale: false, depth: 0, overrideAccess: true }),
          payload.find({ collection: "faqs", locale: "ar", fallbackLocale: false, where: { hidden: { not_equals: true } }, sort: "order", limit: 500, depth: 0, overrideAccess: true }).catch(() => ({ docs: [] })),
        ])) as [Doc, Doc, Doc, { docs: Doc[] }];
        sAr = sA ?? {};
        hAr = hA ?? {};
        fAr = fA ?? {};
        faqArMap = new Map((faqArRes.docs as Doc[]).map((x) => [x.id, x]));
      }

      const missing: string[] = [];
      const D = defaultSite;
      const faqs: [string, string][] = faqEnRes.docs.length
        ? (faqEnRes.docs as Doc[]).map((x) => {
            const ar = faqArMap.get(x.id) ?? {};
            const q = lang === "ar" && hasStr(ar.question) ? ar.question : String(x.question);
            const a = lang === "ar" && hasStr(ar.answer) ? ar.answer : String(x.answer);
            return [q, a];
          })
        : FAQ;

      const wa = digits(sEn.whatsapp || D.contact.whatsappNumber);
      const phone = sEn.phone || D.contact.phone;

      const navMissing: string[] = [];
      const enNav = ((hEn.nav ?? []) as Doc[]).filter((n) => !n.hidden);
      const arNav = (hAr.nav ?? []) as Doc[];
      const nav = enNav.map((n, idx) => {
        const an = arNav.find((x) => x.id === n.id) ?? arNav[idx];
        return {
          label: pickStr(lang, `header.nav.${idx}.label`, n.label, an?.label, navMissing) ?? String(n.label),
          url: n.url,
          mega: !!n.mega,
        };
      });

      const footerMissing: string[] = [];
      const enCols = (fEn.columns ?? []) as Doc[];
      const arCols = (fAr.columns ?? []) as Doc[];
      const cols = enCols.map((c, ci) => {
        const ac = arCols.find((x) => x.id === c.id) ?? arCols[ci];
        const enLinks = (c.links ?? []) as Doc[];
        const arLinks = (ac?.links ?? []) as Doc[];
        return {
          heading: pickStr(lang, `footer.col.${ci}.heading`, c.heading, ac?.heading, footerMissing) ?? String(c.heading),
          links: enLinks.map((l, li) => {
            const al = arLinks.find((x) => x.id === l.id) ?? arLinks[li];
            return {
              label: pickStr(lang, `footer.col.${ci}.link.${li}`, l.label, al?.label, footerMissing) ?? String(l.label),
              url: l.url,
            };
          }),
        };
      });

      const cardReady = !!(i.card?.enabled && i.card?.outletRef && process.env.NGENIUS_API_KEY);
      const addressArr = pickArr(lang, "settings.address", sEn.address as Doc[], sAr.address as Doc[], missing)
        .map((a) => a.line)
        .filter(Boolean);
      const hoursArr = pickArr(lang, "settings.hours", sEn.hours as Doc[], sAr.hours as Doc[], missing)
        .map((a) => a.line)
        .filter(Boolean);

      return {
        contact: {
          email: sEn.email || D.contact.email,
          phone,
          phoneHref: "tel:+" + digits(phone),
          whatsappNumber: wa,
          whatsapp: `https://wa.me/${wa}`,
          whatsappMessage: pickStr(lang, "whatsappMessage", sEn.whatsappMessage, sAr.whatsappMessage, missing) ?? D.contact.whatsappMessage,
          instagram: sEn.instagram || D.contact.instagram,
          facebook: sEn.facebook || undefined,
          arabicUrl: "/ar",
          address: addressArr.length ? addressArr : D.contact.address,
          hours: hoursArr.length ? hoursArr : D.contact.hours,
        },
        logo: mediaUrl(sEn.logo) ?? D.logo,
        logoLight: mediaUrl(sEn.logoLight) ?? D.logoLight,
        logoH: { m: sEn.logoHeightMobile || D.logoH.m, d: sEn.logoHeightDesktop || D.logoH.d },
        colors: { ...D.colors, ...Object.fromEntries(Object.entries(sEn.colors ?? {}).filter(([, v]) => typeof v === "string" && /^#[0-9a-f]{3,8}$/i.test(v as string))) },
        announcement:
          sEn.announcement?.enabled && sEn.announcement?.text
            ? { text: pickStr(lang, "announcement.text", sEn.announcement.text, sAr.announcement?.text, missing) ?? sEn.announcement.text, url: sEn.announcement.url || undefined }
            : null,
        chatbot: sEn.chatbot ?? true,
        whatsappButton: sEn.whatsappButton ?? true,
        b2bCards: sEn.b2bCards ?? true,
        animations: sEn.animations ?? "on",
        checkout: (sEn.checkout ?? "on") === "on",
        nav: nav.length ? nav : D.nav,
        show: { search: hEn.showSearch ?? true, phone: hEn.showPhone ?? true, account: hEn.showAccount ?? true, arabic: hEn.showArabic ?? true },
        footer: {
          kicker: pickStr(lang, "footer.kicker", fEn.kicker, fAr.kicker, footerMissing) ?? D.footer.kicker,
          heading: pickStr(lang, "footer.heading", fEn.heading, fAr.heading, footerMissing) ?? D.footer.heading,
          headingUrl: fEn.headingUrl || D.footer.headingUrl,
          columns: cols.length ? cols : D.footer.columns,
          showPayments: fEn.showPayments ?? true,
          showWatermark: fEn.showWatermark ?? true,
          watermarkImage: mediaUrl(fEn.watermarkImage) ?? D.footer.watermarkImage,
          copyright: pickStr(lang, "footer.copyright", fEn.copyright, fAr.copyright, footerMissing) ?? D.footer.copyright,
        },
        seo: {
          title: pickStr(lang, "seoTitle", sEn.seoTitle, sAr.seoTitle, missing) ?? D.seo.title,
          description: pickStr(lang, "seoDescription", sEn.seoDescription, sAr.seoDescription, missing) ?? D.seo.description,
          image: mediaUrl(sEn.shareImage),
          index: !!sEn.allowIndexing,
        },
        payments: {
          card: cardReady,
          cod: i.cod ?? true,
          transfer: i.transfer ?? true,
          transferDetails: i.transferDetails || undefined,
          deliveryFee: Number(i.deliveryFee) || 0,
          freeOver: i.freeDeliveryOver ? Number(i.freeDeliveryOver) : undefined,
        },
        b2bCard: {
          kicker: pickStr(lang, "b2bCard.kicker", sEn.b2bCard?.kicker, sAr.b2bCard?.kicker, missing) ?? DEFAULT_PROMOS.b2bCard.kicker,
          accent: pickStr(lang, "b2bCard.accent", sEn.b2bCard?.accent, sAr.b2bCard?.accent, missing) ?? DEFAULT_PROMOS.b2bCard.accent,
          heading: pickStr(lang, "b2bCard.heading", sEn.b2bCard?.heading, sAr.b2bCard?.heading, missing) ?? DEFAULT_PROMOS.b2bCard.heading,
          body: pickStr(lang, "b2bCard.body", sEn.b2bCard?.body, sAr.b2bCard?.body, missing) ?? DEFAULT_PROMOS.b2bCard.body,
          buttonLabel: pickStr(lang, "b2bCard.buttonLabel", sEn.b2bCard?.buttonLabel, sAr.b2bCard?.buttonLabel, missing) ?? DEFAULT_PROMOS.b2bCard.buttonLabel,
          compactText: pickStr(lang, "b2bCard.compactText", sEn.b2bCard?.compactText, sAr.b2bCard?.compactText, missing) ?? DEFAULT_PROMOS.b2bCard.compactText,
        },
        consultPanel: {
          kicker: pickStr(lang, "consultPanel.kicker", sEn.consultPanel?.kicker, sAr.consultPanel?.kicker, missing) ?? DEFAULT_PROMOS.consultPanel.kicker,
          accent: pickStr(lang, "consultPanel.accent", sEn.consultPanel?.accent, sAr.consultPanel?.accent, missing) ?? DEFAULT_PROMOS.consultPanel.accent,
          heading: pickStr(lang, "consultPanel.heading", sEn.consultPanel?.heading, sAr.consultPanel?.heading, missing) ?? DEFAULT_PROMOS.consultPanel.heading,
          body: pickStr(lang, "consultPanel.body", sEn.consultPanel?.body, sAr.consultPanel?.body, missing) ?? DEFAULT_PROMOS.consultPanel.body,
          buttonLabel: pickStr(lang, "consultPanel.buttonLabel", sEn.consultPanel?.buttonLabel, sAr.consultPanel?.buttonLabel, missing) ?? DEFAULT_PROMOS.consultPanel.buttonLabel,
        },
        forms: {
          quoteTypes: pickArr(lang, "quoteTypes", sEn.quoteTypes as Doc[], sAr.quoteTypes as Doc[], missing).map((x) => x.label).filter(Boolean).length
            ? pickArr(lang, "quoteTypes", sEn.quoteTypes as Doc[], sAr.quoteTypes as Doc[], []).map((x) => String(x.label))
            : DEFAULT_FORMS.quoteTypes,
          quoteLocations: pickArr(lang, "quoteLocations", sEn.quoteLocations as Doc[], sAr.quoteLocations as Doc[], missing).map((x) => x.label).filter(Boolean).length
            ? pickArr(lang, "quoteLocations", sEn.quoteLocations as Doc[], sAr.quoteLocations as Doc[], []).map((x) => String(x.label))
            : DEFAULT_FORMS.quoteLocations,
          quoteFrequencies: pickArr(lang, "quoteFrequencies", sEn.quoteFrequencies as Doc[], sAr.quoteFrequencies as Doc[], missing).map((x) => x.label).filter(Boolean).length
            ? pickArr(lang, "quoteFrequencies", sEn.quoteFrequencies as Doc[], sAr.quoteFrequencies as Doc[], []).map((x) => String(x.label))
            : DEFAULT_FORMS.quoteFrequencies,
          emirates: pickArr(lang, "emirates", sEn.emirates as Doc[], sAr.emirates as Doc[], missing).map((x) => x.label).filter(Boolean).length
            ? pickArr(lang, "emirates", sEn.emirates as Doc[], sAr.emirates as Doc[], []).map((x) => String(x.label))
            : DEFAULT_FORMS.emirates,
          paymentCopy: {
            cardLabel: pickStr(lang, "paymentCopy.cardLabel", sEn.paymentCopy?.cardLabel, sAr.paymentCopy?.cardLabel, missing) ?? DEFAULT_FORMS.paymentCopy.cardLabel,
            cardDesc: pickStr(lang, "paymentCopy.cardDesc", sEn.paymentCopy?.cardDesc, sAr.paymentCopy?.cardDesc, missing) ?? DEFAULT_FORMS.paymentCopy.cardDesc,
            cardLinkDesc: pickStr(lang, "paymentCopy.cardLinkDesc", sEn.paymentCopy?.cardLinkDesc, sAr.paymentCopy?.cardLinkDesc, missing) ?? DEFAULT_FORMS.paymentCopy.cardLinkDesc,
            codLabel: pickStr(lang, "paymentCopy.codLabel", sEn.paymentCopy?.codLabel, sAr.paymentCopy?.codLabel, missing) ?? DEFAULT_FORMS.paymentCopy.codLabel,
            codDesc: pickStr(lang, "paymentCopy.codDesc", sEn.paymentCopy?.codDesc, sAr.paymentCopy?.codDesc, missing) ?? DEFAULT_FORMS.paymentCopy.codDesc,
            transferLabel: pickStr(lang, "paymentCopy.transferLabel", sEn.paymentCopy?.transferLabel, sAr.paymentCopy?.transferLabel, missing) ?? DEFAULT_FORMS.paymentCopy.transferLabel,
            transferDesc: pickStr(lang, "paymentCopy.transferDesc", sEn.paymentCopy?.transferDesc, sAr.paymentCopy?.transferDesc, missing) ?? DEFAULT_FORMS.paymentCopy.transferDesc,
            checkoutNote: pickStr(lang, "paymentCopy.checkoutNote", sEn.paymentCopy?.checkoutNote, sAr.paymentCopy?.checkoutNote, missing) ?? DEFAULT_FORMS.paymentCopy.checkoutNote,
          },
        },
        faqs,
        navTranslated: lang === "ar" && navMissing.length === 0,
        footerTranslated: lang === "ar" && footerMissing.length === 0,
        untranslated: lang === "ar" && (missing.length > 0 || navMissing.length > 0 || footerMissing.length > 0),
        missingAr: lang === "ar" ? [...missing, ...navMissing, ...footerMissing] : undefined,
      };
  },
  ["site-v3"],
  { tags: ["site", "faqs"], revalidate: 3600 }
);
async function loadSite(lang: Lang): Promise<Site> {
  if (!hasDb()) return defaultSite;
  try {
    return await loadSiteCached(lang);
  } catch (e) {
    console.error("[store] settings fallback:", (e as Error).message);
    return defaultSite;
  }
}
export const getSite = cache(async (explicitLang?: Lang) => loadSite(explicitLang ?? (await getLang())));

/* ------------------------------- homepage ------------------------------- */
function mergeHomepageBlocks(enBlocks: Doc[], arBlocks: Doc[], lang: Lang, missing: string[]): Doc[] {
  return enBlocks.map((b, i) => {
    if (lang !== "ar") return b;
    const ab = arBlocks.find((x) => x.id === b.id) ?? arBlocks[i] ?? {};
    const out: Doc = { ...b };
    for (const k of ["label", "heading", "accent", "body", "note", "caption", "text"]) {
      if (hasStr(b[k])) out[k] = pickStr(lang, `sections.${i}.${k}`, b[k], ab[k], missing);
    }
    if (b.button && typeof b.button === "object" && hasStr(b.button.label)) {
      out.button = { ...b.button, label: pickStr(lang, `sections.${i}.button.label`, b.button.label, ab.button?.label, missing) };
    }
    if (Array.isArray(b.slides)) {
      const aSlides = Array.isArray(ab.slides) ? (ab.slides as Doc[]) : [];
      out.slides = (b.slides as Doc[]).map((s, si) => {
        const as = aSlides.find((x) => x.id === s.id) ?? aSlides[si] ?? {};
        return {
          ...s,
          kicker: pickStr(lang, `sections.${i}.slides.${si}.kicker`, s.kicker, as.kicker, missing),
          title: pickStr(lang, `sections.${i}.slides.${si}.title`, s.title, as.title, missing),
          text: pickStr(lang, `sections.${i}.slides.${si}.text`, s.text, as.text, missing),
        };
      });
    }
    if (Array.isArray(b.items) && b.blockType === "clients") {
      const aItems = Array.isArray(ab.items) ? (ab.items as Doc[]) : [];
      out.items = (b.items as Doc[]).map((c, ci) => {
        const ac = aItems.find((x) => x.id === c.id) ?? aItems[ci] ?? {};
        return { ...c, name: pickStr(lang, `sections.${i}.clients.${ci}.name`, c.name, ac.name, missing) };
      });
    }
    return out;
  });
}

const loadHomeCached = unstable_cache(
  async (lang: Lang): Promise<Doc | null> => {
    const payload = await payloadClient();
    const hEn = (await payload.findGlobal({ slug: "homepage", locale: "en", fallbackLocale: false, depth: 2, overrideAccess: true })) as Doc;
    if (!hEn?.sections?.length && !hEn?.hero?.line1) return null;
    if (lang !== "ar") return JSON.parse(JSON.stringify(hEn));

    const hAr = (await payload.findGlobal({ slug: "homepage", locale: "ar", fallbackLocale: false, depth: 0, overrideAccess: true })) as Doc;
    const missing: string[] = [];
    const enHero = hEn.hero ?? {};
    const arHero = hAr?.hero ?? {};
    const merged = {
      ...hEn,
      hero: {
        ...enHero,
        line1: pickStr(lang, "hero.line1", enHero.line1, arHero.line1, missing),
        line2: pickStr(lang, "hero.line2", enHero.line2, arHero.line2, missing),
        accent: pickStr(lang, "hero.accent", enHero.accent, arHero.accent, missing),
        subline: pickStr(lang, "hero.subline", enHero.subline, arHero.subline, missing),
        button: enHero.button
          ? { ...enHero.button, label: pickStr(lang, "hero.button.label", enHero.button.label, arHero.button?.label, missing) }
          : enHero.button,
      },
      sections: mergeHomepageBlocks(Array.isArray(hEn.sections) ? hEn.sections : [], Array.isArray(hAr?.sections) ? hAr.sections : [], lang, missing),
      untranslated: missing.length > 0,
      missingAr: missing,
    };
    return JSON.parse(JSON.stringify(merged));
  },
  ["home-v2"],
  { tags: ["site", "catalog"], revalidate: 3600 }
);

async function loadHome(lang: Lang): Promise<Doc | null> {
  if (!hasDb()) return null;
  try {
    return await loadHomeCached(lang);
  } catch (e) {
    console.error("[store] homepage fallback:", (e as Error).message);
    return null;
  }
}
export const getHome = cache(async (explicitLang?: Lang) => loadHome(explicitLang ?? (await getLang())));

/* -------------------------------- pages -------------------------------- */
export type CmsPage = DefaultPage & { heroImage?: string; untranslated?: boolean; missingAr?: string[] };

const loadPageCached = unstable_cache(
  async (slug: string, lang: Lang): Promise<CmsPage | null> => {
    const def = DEFAULT_PAGES[slug];
    const payload = await payloadClient();
      const rEn = await payload.find({ collection: "pages", locale: "en", fallbackLocale: false, where: { slug: { equals: slug } }, limit: 1, depth: 1, overrideAccess: true });
      const d = rEn.docs[0] as Doc | undefined;
      if (!d) return def ?? null;
      let ar: Doc = {};
      if (lang === "ar") {
        const rAr = await payload.find({ collection: "pages", locale: "ar", fallbackLocale: false, where: { id: { equals: d.id } }, limit: 1, depth: 0, overrideAccess: true });
        ar = (rAr.docs[0] as Doc | undefined) ?? {};
      }
      const missing: string[] = [];
      const enGal = Array.isArray(d.gallery) ? (d.gallery as Doc[]) : [];
      const arGal = Array.isArray(ar.gallery) ? (ar.gallery as Doc[]) : [];

      return {
        slug: d.slug,
        title: pickStr(lang, "title", d.title || def?.title, ar.title, missing) ?? d.slug,
        accent: pickStr(lang, "accent", d.accent ?? def?.accent, ar.accent, missing),
        heading: pickStr(lang, "heading", d.heading ?? def?.heading, ar.heading, missing),
        numeral: pickStr(lang, "numeral", d.numeral ?? def?.numeral, ar.numeral, missing),
        tone: d.tone ?? def?.tone ?? "white",
        intro: pickStr(lang, "intro", d.intro ?? def?.intro, ar.intro, missing),
        heroImage: mediaUrl(d.heroImage) ?? d.heroImageFallback ?? def?.heroImageFallback,
        heroImageFallback: d.heroImageFallback ?? def?.heroImageFallback,
        heroImageAlt: pickStr(lang, "heroImageAlt", d.heroImageAlt ?? def?.heroImageAlt, ar.heroImageAlt, missing),
        seoTitle: pickStr(lang, "seoTitle", d.seoTitle ?? def?.seoTitle, ar.seoTitle, missing),
        seoDesc: pickStr(lang, "seoDesc", d.seoDesc ?? def?.seoDesc, ar.seoDesc, missing),
        body: pickStr(lang, "body", d.body ?? def?.body, ar.body, missing),
        timeline: pickArr(lang, "timeline", (d.timeline?.length ? d.timeline : def?.timeline) as Doc[], ar.timeline as Doc[], missing) as DefaultPage["timeline"],
        cards: pickArr(lang, "cards", (d.cards?.length ? d.cards : def?.cards) as Doc[], ar.cards as Doc[], missing) as DefaultPage["cards"],
        steps: pickArr(lang, "steps", (d.steps?.length ? d.steps : def?.steps) as Doc[], ar.steps as Doc[], missing) as DefaultPage["steps"],
        listSection:
          d.listSection?.title || d.listSection?.body || def?.listSection
            ? {
                title: pickStr(lang, "listSection.title", d.listSection?.title ?? def?.listSection?.title, ar.listSection?.title, missing) ?? "",
                body: pickStr(lang, "listSection.body", d.listSection?.body ?? def?.listSection?.body, ar.listSection?.body, missing),
                items: pickArr(lang, "listSection.items", (d.listSection?.items?.length ? d.listSection.items : def?.listSection?.items) as Doc[], ar.listSection?.items as Doc[], missing) as { text: string }[],
              }
            : undefined,
        secondarySection:
          d.secondarySection?.title || d.secondarySection?.body || def?.secondarySection
            ? {
                title: pickStr(lang, "secondarySection.title", d.secondarySection?.title ?? def?.secondarySection?.title, ar.secondarySection?.title, missing) ?? "",
                body: pickStr(lang, "secondarySection.body", d.secondarySection?.body ?? def?.secondarySection?.body, ar.secondarySection?.body, missing),
                items: pickArr(lang, "secondarySection.items", (d.secondarySection?.items?.length ? d.secondarySection.items : def?.secondarySection?.items) as Doc[], ar.secondarySection?.items as Doc[], missing) as { text: string }[],
              }
            : undefined,
        gallery: enGal.length
          ? enGal.map((g, i) => {
              const ag = arGal.find((x) => x.id === g.id) ?? arGal[i] ?? {};
              return {
                fallbackUrl: mediaUrl(g.image) ?? g.fallbackUrl ?? "",
                caption: pickStr(lang, `gallery.${i}.caption`, g.caption, ag.caption, missing) ?? "",
                layout: g.layout ?? "normal",
              };
            })
          : def?.gallery,
        locations: pickArr(lang, "locations", (d.locations?.length ? d.locations : def?.locations) as Doc[], ar.locations as Doc[], missing) as DefaultPage["locations"],
        sections: pickArr(lang, "sections", (d.sections?.length ? d.sections : def?.sections) as Doc[], ar.sections as Doc[], missing) as DefaultPage["sections"],
        cta:
          d.cta?.label || d.cta?.note || def?.cta
            ? {
                note: pickStr(lang, "cta.note", d.cta?.note ?? def?.cta?.note, ar.cta?.note, missing),
                label: pickStr(lang, "cta.label", d.cta?.label ?? def?.cta?.label, ar.cta?.label, missing),
                url: d.cta?.url ?? def?.cta?.url,
              }
            : undefined,
        untranslated: lang === "ar" && missing.length > 0,
        missingAr: lang === "ar" && missing.length > 0 ? missing : undefined,
      };
  },
  ["page-v2"],
  { tags: ["pages"], revalidate: 3600 }
);
async function loadPage(slug: string, lang: Lang): Promise<CmsPage | null> {
  if (!hasDb()) return DEFAULT_PAGES[slug] ?? null;
  try {
    return await loadPageCached(slug, lang);
  } catch (e) {
    console.error(`[store] page fallback (${slug}):`, (e as Error).message);
    return DEFAULT_PAGES[slug] ?? null;
  }
}
export const getPage = cache(async (slug: string, explicitLang?: Lang) => loadPage(slug, explicitLang ?? (await getLang())));

const loadFaqsDetailedCached = unstable_cache(
  async (lang: Lang): Promise<{ items: [string, string][]; untranslated: boolean; missingAr: string[] }> => {
    const payload = await payloadClient();
      const rEn = await payload.find({ collection: "faqs", locale: "en", fallbackLocale: false, where: { hidden: { not_equals: true } }, sort: "order", limit: 500, depth: 0, overrideAccess: true });
      if (!rEn.docs.length) return { items: FAQ, untranslated: false, missingAr: [] };
      let arMap = new Map<string | number, Doc>();
      if (lang === "ar") {
        const rAr = await payload.find({ collection: "faqs", locale: "ar", fallbackLocale: false, where: { hidden: { not_equals: true } }, sort: "order", limit: 500, depth: 0, overrideAccess: true });
        arMap = new Map((rAr.docs as Doc[]).map((x) => [x.id, x]));
      }
      const missing: string[] = [];
      const items: [string, string][] = (rEn.docs as Doc[]).map((x, idx) => {
        const ar = arMap.get(x.id) ?? {};
        const q = pickStr(lang, `faq.${idx}.question`, x.question, ar.question, missing) ?? String(x.question);
        const a = pickStr(lang, `faq.${idx}.answer`, x.answer, ar.answer, missing) ?? String(x.answer);
        return [q, a];
      });
      return { items, untranslated: lang === "ar" && missing.length > 0, missingAr: missing };
  },
  ["faqs-v2"],
  { tags: ["faqs"], revalidate: 3600 }
);
async function loadFaqsDetailed(lang: Lang): Promise<{ items: [string, string][]; untranslated: boolean; missingAr: string[] }> {
  if (!hasDb()) return { items: FAQ, untranslated: false, missingAr: [] };
  try {
    return await loadFaqsDetailedCached(lang);
  } catch {
    return { items: FAQ, untranslated: false, missingAr: [] };
  }
}
export const getFaqsDetailed = cache(async (explicitLang?: Lang) => loadFaqsDetailed(explicitLang ?? (await getLang())));
export const getFaqs = cache(async (explicitLang?: Lang) => (await getFaqsDetailed(explicitLang)).items);

const loadCustomPageSlugs = unstable_cache(
  async (): Promise<string[]> => {
    if (!hasDb()) return [];
    try {
      const payload = await payloadClient();
      const r = await payload.find({ collection: "pages", locale: "en", limit: 500, depth: 0, overrideAccess: true, select: { slug: true } });
      return (r.docs as Doc[]).map((d) => String(d.slug)).filter((s) => !(s in DEFAULT_PAGES));
    } catch {
      return [];
    }
  },
  ["custom-page-slugs-v1"],
  { tags: ["pages"], revalidate: 3600 }
);
export const getCustomPageSlugs = cache(() => loadCustomPageSlugs());

/* ------------------------ Arabic equivalent map ------------------------ */
export type ArabicAvailability = {
  home: boolean;
  faqs: boolean;
  products: string[];
  categories: string[];
  goals: string[];
  pages: string[];
};

const EMPTY_AR: ArabicAvailability = { home: false, faqs: false, products: [], categories: [], goals: [], pages: [] };

const isDistinctAr = (arVal: unknown, enVal: unknown): boolean =>
  hasStr(arVal) && arVal.trim() !== (hasStr(enVal) ? enVal.trim() : "");

const loadArabicAvailabilityCached = unstable_cache(
  async (): Promise<ArabicAvailability> => {
    const payload = await payloadClient();
    const [pEn, pAr, cEn, cAr, gEn, gAr, pgEn, pgAr, faqEn, faqAr, homeEn, homeAr] = await Promise.all([
      payload.find({ collection: "products", locale: "en", fallbackLocale: false, where: { status: { equals: "published" } }, limit: 5000, depth: 0, overrideAccess: true }),
      payload.find({ collection: "products", locale: "ar", fallbackLocale: false, where: { status: { equals: "published" } }, limit: 5000, depth: 0, overrideAccess: true }),
      payload.find({ collection: "categories", locale: "en", fallbackLocale: false, limit: 500, depth: 0, overrideAccess: true }),
      payload.find({ collection: "categories", locale: "ar", fallbackLocale: false, limit: 500, depth: 0, overrideAccess: true }),
      payload.find({ collection: "goals", locale: "en", fallbackLocale: false, where: { hidden: { not_equals: true } }, limit: 500, depth: 0, overrideAccess: true }).catch(() => ({ docs: [] })),
      payload.find({ collection: "goals", locale: "ar", fallbackLocale: false, where: { hidden: { not_equals: true } }, limit: 500, depth: 0, overrideAccess: true }).catch(() => ({ docs: [] })),
      payload.find({ collection: "pages", locale: "en", fallbackLocale: false, limit: 500, depth: 0, overrideAccess: true }).catch(() => ({ docs: [] })),
      payload.find({ collection: "pages", locale: "ar", fallbackLocale: false, limit: 500, depth: 0, overrideAccess: true }).catch(() => ({ docs: [] })),
      payload.find({ collection: "faqs", locale: "en", fallbackLocale: false, where: { hidden: { not_equals: true } }, limit: 500, depth: 0, overrideAccess: true }).catch(() => ({ docs: [] })),
      payload.find({ collection: "faqs", locale: "ar", fallbackLocale: false, where: { hidden: { not_equals: true } }, limit: 500, depth: 0, overrideAccess: true }).catch(() => ({ docs: [] })),
      payload.findGlobal({ slug: "homepage", locale: "en", fallbackLocale: false, depth: 0, overrideAccess: true }).catch(() => ({})),
      payload.findGlobal({ slug: "homepage", locale: "ar", fallbackLocale: false, depth: 0, overrideAccess: true }).catch(() => ({})),
    ]);
    const hE = homeEn as Doc;
    const hA = homeAr as Doc;
    const hasHome =
      isDistinctAr(hA?.hero?.line1, hE?.hero?.line1) ||
      isDistinctAr(hA?.hero?.subline, hE?.hero?.subline) ||
      (Array.isArray(hA?.sections) &&
        (hA.sections as Doc[]).some((b, i) => {
          const eb = (Array.isArray(hE?.sections) ? (hE.sections as Doc[])[i] : {}) ?? {};
          return isDistinctAr(b.heading, eb.heading) || isDistinctAr(b.body, eb.body);
        }));
    const faqEnMap = new Map((faqEn.docs as Doc[]).map((d) => [d.id, d]));
    const hasFaqs = (faqAr.docs as Doc[]).some((f) => {
      const ef = faqEnMap.get(f.id) ?? {};
      return isDistinctAr(f.question, ef.question) && isDistinctAr(f.answer, ef.answer);
    });
    const filterDistinct = (enDocs: Doc[], arDocs: Doc[], key: string): string[] => {
      const enMap = new Map(enDocs.map((d) => [d.id, d]));
      return arDocs.filter((d) => isDistinctAr(d[key], enMap.get(d.id)?.[key])).map((d) => String(d.slug));
    };
    return {
      home: hasHome,
      faqs: hasFaqs,
      products: filterDistinct(pEn.docs as Doc[], pAr.docs as Doc[], "name"),
      categories: filterDistinct(cEn.docs as Doc[], cAr.docs as Doc[], "label"),
      goals: filterDistinct(gEn.docs as Doc[], gAr.docs as Doc[], "label"),
      pages: filterDistinct(pgEn.docs as Doc[], pgAr.docs as Doc[], "title"),
    };
  },
  ["ar-availability-v2"],
  { tags: ["catalog", "pages", "faqs", "site"], revalidate: 3600 }
);

export const getArabicAvailability = cache(async (): Promise<ArabicAvailability> => {
  if (!hasDb()) return EMPTY_AR;
  try {
    return await loadArabicAvailabilityCached();
  } catch {
    return EMPTY_AR;
  }
});
