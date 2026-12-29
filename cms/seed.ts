import type { Endpoint, Payload } from "payload";
import raw from "../lib/products.json";
import { categories, goals, productCopy, VET_PRODUCTS, type Product } from "../lib/catalog";
import { defaultSite } from "../lib/site";
import { DEFAULT_PAGES, DEFAULT_PROMOS } from "../lib/page-defaults";
import { FAQ } from "../lib/faq";

/** Copies the current website into the admin. Safe to run repeatedly: skips anything that already exists. */
export async function seed(payload: Payload) {
  const report = { products: 0, categories: 0, goals: 0, faqs: 0, pages: 0, globals: 0 };
  const existing = await payload.count({ collection: "products", overrideAccess: true });
  if (existing.totalDocs === 0) {
    for (const p of raw as Product[]) {
      const c = productCopy(p);
      await payload.create({
        collection: "products",
        overrideAccess: true,
        context: { skipIntegrations: true },
        data: {
          name: p.name,
          slug: p.slug,
          status: "published",
          legacyId: p.id,
          featured: ["The Champion Mix", "Bullet", "Zabeel 365"].includes(p.name),
          lede: c?.lede,
          short: p.short,
          benefits: (c?.benefits ?? []).map((text) => ({ text })),
          description: c?.description || p.description,
          feeding: c?.feeding?.join("\n"),
          ingredients: c?.ingredients?.join("\n"),
          vetAdvice: VET_PRODUCTS.includes(p.name),
          legacyImages: p.images.map((url) => ({ url })),
          price: p.type === "variable" ? undefined : p.price,
          compareAt: p.regular > p.price ? p.regular : undefined,
          priceOnRequest: !(p.purchasable && p.price >= 5),
          sku: p.sku || undefined,
          inStock: p.inStock,
          variations: (p.variations ?? []).map((v) => ({ label: v.label, price: v.price, legacyId: v.id })),
          cats: p.cats,
          seoTitle: c?.seoTitle,
          seoDesc: c?.seoDesc,
        },
      });
      report.products++;
    }
  }
  const catCount = await payload.count({ collection: "categories", overrideAccess: true });
  if (catCount.totalDocs === 0) {
    let order = 0;
    for (const c of categories) {
      await payload.create({
        collection: "categories",
        overrideAccess: true,
        data: {
          label: c.label,
          slug: c.slug,
          order: order++,
          title: c.title,
          menuLine: c.menuLine,
          intro: c.intro,
          seoTitle: c.seoTitle,
          seoDesc: c.seoDesc,
          subcategories: c.groups.flatMap((g) => g.items.map((l) => ({ label: l.label, slug: l.slug, group: g.label, intro: l.intro, seoTitle: l.seoTitle }))),
        },
      });
      report.categories++;
    }
  }

  const goalCount = await payload.count({ collection: "goals", overrideAccess: true });
  if (goalCount.totalDocs === 0) {
    let order = 0;
    for (const g of goals) {
      await payload.create({
        collection: "goals",
        overrideAccess: true,
        data: {
          label: g.label,
          slug: g.slug,
          group: g.group,
          blurb: g.blurb,
          seoTitle: g.seoTitle,
          order: order++,
          matchTags: g.match.cats ?? [],
          matchNames: g.match.names ?? [],
          matchNameIncludes: g.match.nameIncludes ?? [],
        },
      });
      report.goals++;
    }
  }

  const faqCount = await payload.count({ collection: "faqs", overrideAccess: true });
  if (faqCount.totalDocs === 0) {
    let order = 0;
    for (const [question, answer] of FAQ) {
      await payload.create({
        collection: "faqs",
        overrideAccess: true,
        data: { question, answer, order: order++ },
      });
      report.faqs++;
    }
  }

  const pageCount = await payload.count({ collection: "pages", overrideAccess: true });
  if (pageCount.totalDocs === 0) {
    for (const p of Object.values(DEFAULT_PAGES)) {
      await payload.create({
        collection: "pages",
        overrideAccess: true,
        data: {
          title: p.title,
          slug: p.slug,
          accent: p.accent,
          heading: p.heading,
          numeral: p.numeral,
          tone: p.tone ?? "white",
          intro: p.intro,
          heroImageFallback: p.heroImageFallback,
          heroImageAlt: p.heroImageAlt,
          seoTitle: p.seoTitle,
          seoDesc: p.seoDesc,
          body: p.body,
          timeline: p.timeline,
          cards: p.cards,
          steps: p.steps,
          listSection: p.listSection,
          secondarySection: p.secondarySection,
          gallery: p.gallery,
          locations: p.locations,
          sections: p.sections,
          cta: p.cta,
        },
      });
      report.pages++;
    }
  }

  const D = defaultSite;
  const settings = (await payload.findGlobal({ slug: "settings", overrideAccess: true })) as { address?: unknown[]; b2bCard?: { body?: string } };
  if (!settings.address?.length) {
    await payload.updateGlobal({
      slug: "settings",
      overrideAccess: true,
      data: {
        email: D.contact.email,
        phone: D.contact.phone,
        whatsapp: D.contact.whatsappNumber,
        whatsappMessage: D.contact.whatsappMessage,
        instagram: D.contact.instagram,
        arabicUrl: D.contact.arabicUrl,
        address: D.contact.address.map((line) => ({ line })),
        hours: D.contact.hours.map((line) => ({ line })),
        seoTitle: D.seo.title,
        seoDescription: D.seo.description,
        b2bCard: DEFAULT_PROMOS.b2bCard,
        consultPanel: DEFAULT_PROMOS.consultPanel,
      },
    });
    await payload.updateGlobal({ slug: "header", overrideAccess: true, data: { nav: D.nav.map((n) => ({ label: n.label, url: n.url, mega: !!n.mega })) } });
    await payload.updateGlobal({
      slug: "footer",
      overrideAccess: true,
      data: { kicker: D.footer.kicker, heading: D.footer.heading, headingUrl: D.footer.headingUrl, columns: D.footer.columns },
    });
    await payload.updateGlobal({
      slug: "homepage",
      overrideAccess: true,
      data: {
        hero: {
          media: "video",
          line1: "NATURE PROVIDES.",
          line2: "SCIENCE",
          accent: "Perfects.",
          subline: "Premium animal nutrition crafted with German-engineered precision and rooted in UAE heritage.",
          button: { label: "Explore the range", url: "/shop" },
          align: "right",
        },
        sections: [
          {
            blockType: "about",
            tone: "teal",
            label: "About Zabeel Feed",
            heading: "STRONG FOUNDATIONS.",
            accent: "Brighter tomorrows",
            body: "At Zabeel Feed mill, our aim is to help animal owners, breeders and professionals choose nutrition for the animals in their care, bringing natural ingredients together with scientific research.",
            note: "Founded in 1985 to feed the Royal family’s animals, Zabeel Feed is today a wholly owned subsidiary of Dubai Racing Club.",
            button: { label: "About us", url: "/about" },
          },
          { blockType: "highlights", tone: "navy", label: "Product highlights", accent: "Featured", heading: "FEEDS.", button: { label: "Shop all products", url: "/shop" } },
          {
            blockType: "clients",
            label: "Our clients",
            accent: "Trusted across",
            heading: "THE GULF.",
            body: "Zabeel Feed supplies stables, farms, zoos and trade partners in the UAE and other GCC markets, including Saudi Arabia.",
            items: ["Racing stables", "Endurance teams", "Camel owners", "Livestock farms", "Zoos and wildlife parks", "Retailers and distributors"].map((name) => ({ name })),
            showQuoteLink: true,
          },
          {
            blockType: "facility",
            label: "The facility",
            accent: "Built For",
            heading: "WHAT’S NEXT.",
            autoplaySeconds: 7,
            slides: [
              { kicker: "Dubai, UAE — Zabeel Feed", title: "Built around care", text: "A new perspective on the place where nature meets science." },
              { kicker: "Made in Dubai", title: "Precision at the mill", text: "Five production lines use German manufacturing technology." },
              { kicker: "Established in 1985", title: "The Royal stables", text: "Our mill first produced feed for the animals of Dubai’s Royal family." },
              { kicker: "Rooted in Dubai", title: "Across the Gulf", text: "We supply feed in the UAE and other GCC markets, including Saudi Arabia." },
            ],
          },
        ],
      },
    });
    report.globals = 4;
  }
  return report;
}

export const seedEndpoint: Endpoint = {
  path: "/seed",
  method: "post",
  handler: async (req) => {
    const role = (req.user as { role?: string; collection?: string } | null);
    if (!role || role.collection !== "users" || !["admin", "manager"].includes(role.role ?? "")) {
      return Response.json({ error: "Only admins and managers can import." }, { status: 403 });
    }
    try {
      const r = await seed(req.payload);
      try {
        const { revalidateTag } = await import("next/cache");
        revalidateTag("catalog");
        revalidateTag("site");
        revalidateTag("pages");
        revalidateTag("faqs");
      } catch {}
      return Response.json({
        message: `Imported ${r.products} products, ${r.categories} categories, ${r.goals} goals, ${r.faqs} FAQs, ${r.pages} pages and ${r.globals} settings globals.`,
      });
    } catch (e) {
      return Response.json({ error: (e as Error).message }, { status: 500 });
    }
  },
};
