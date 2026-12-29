/**
 * Backfills ALL static text/defaults (copy.json, page-defaults.ts, slides.ts, faq.ts,
 * catalog.ts, site.ts) into EMPTY Admin fields only. Never overwrites existing values.
 *
 * Usage:
 *   node scripts/run.mjs scripts/backfill-cms.ts          # dry run (default)
 *   node scripts/run.mjs scripts/backfill-cms.ts --apply  # write empty fields to Postgres
 */
import { categories, goals, productCopy, VET_PRODUCTS, products as staticProducts } from "../lib/catalog";
import { defaultSite } from "../lib/site";
import { DEFAULT_FORMS, DEFAULT_PAGES, DEFAULT_PROMOS } from "../lib/page-defaults";
import { DEFAULT_SLIDES } from "../lib/slides";
import { FAQ } from "../lib/faq";

const args = process.argv.slice(3);
const apply = args.includes("--apply");
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Doc = Record<string, any>;

const emptyStr = (v: unknown) => v == null || String(v).trim() === "";
const emptyArr = (v: unknown) => !Array.isArray(v) || v.length === 0;

async function main() {
  const counts = {
    productsToFill: 0,
    categoriesToCreate: 0,
    categoriesToFill: 0,
    goalsToCreate: 0,
    faqsToCreate: 0,
    pagesToCreate: 0,
    pagesToFill: 0,
    settingsFields: 0,
    headerFields: 0,
    footerFields: 0,
    homepageFields: 0,
  };

  if (!apply && !(process.env.DATABASE_URI || process.env.DATABASE_URL || process.env.POSTGRES_URL)) {
    console.log("=== Backfill CMS (OFFLINE DRY RUN — no DB connected) ===");
    console.log(`Static source items ready to backfill into empty DB fields:`);
    console.log(`  Products with copy.json text: ${staticProducts.filter((p) => !!productCopy(p)).length} / ${staticProducts.length}`);
    console.log(`  Categories: ${categories.length} (${categories.reduce((s, c) => s + c.groups.reduce((a, g) => a + g.items.length, 0), 0)} subcategories)`);
    console.log(`  Feeding goals: ${goals.length}`);
    console.log(`  FAQs: ${FAQ.length}`);
    console.log(`  Pages: ${Object.keys(DEFAULT_PAGES).length} (${Object.keys(DEFAULT_PAGES).join(", ")})`);
    console.log(`  Settings/Forms: quoteTypes(${DEFAULT_FORMS.quoteTypes.length}), quoteLocations(${DEFAULT_FORMS.quoteLocations.length}), quoteFrequencies(${DEFAULT_FORMS.quoteFrequencies.length}), emirates(${DEFAULT_FORMS.emirates.length}), paymentCopy, b2bCard, consultPanel`);
    console.log(`  Homepage facility slides: ${DEFAULT_SLIDES.length}`);
    console.log("\nConnect DATABASE_URL and run:");
    console.log("  node scripts/run.mjs scripts/backfill-cms.ts          # live DB dry run");
    console.log("  node scripts/run.mjs scripts/backfill-cms.ts --apply  # apply empty fields only");
    process.exit(0);
  }

  const { default: config } = await import("../payload.config");
  const { getPayload } = await import("payload");
  const payload = await getPayload({ config: await config });

  // 1. Products (fill empty text fields from copy.json / catalog only)
  const dbProds = await payload.find({ collection: "products", limit: 5000, depth: 0, overrideAccess: true });
  for (const doc of dbProds.docs as Doc[]) {
    const sp = staticProducts.find((p) => p.id === doc.legacyId || p.slug === doc.slug);
    if (!sp) continue;
    const c = productCopy(sp);
    const patch: Doc = {};
    if (c) {
      if (emptyStr(doc.lede) && c.lede) patch.lede = c.lede;
      if (emptyArr(doc.benefits) && c.benefits?.length) patch.benefits = c.benefits.map((text) => ({ text }));
      if (emptyStr(doc.description) && c.description) patch.description = c.description;
      if (emptyStr(doc.feeding) && c.feeding?.length) patch.feeding = c.feeding.join("\n");
      if (emptyStr(doc.ingredients) && c.ingredients?.length) patch.ingredients = c.ingredients.join("\n");
      if (emptyStr(doc.seoTitle) && c.seoTitle) patch.seoTitle = c.seoTitle;
      if (emptyStr(doc.seoDesc) && c.seoDesc) patch.seoDesc = c.seoDesc;
    }
    if (doc.vetAdvice == null && VET_PRODUCTS.includes(sp.name)) patch.vetAdvice = true;
    if (Object.keys(patch).length) {
      counts.productsToFill++;
      if (apply) {
        await payload.update({ collection: "products", id: doc.id, data: patch, overrideAccess: true, context: { skipIntegrations: true } });
      }
    }
  }

  // 2. Categories
  const dbCats = await payload.find({ collection: "categories", limit: 500, depth: 0, overrideAccess: true });
  const catBySlug = new Map((dbCats.docs as Doc[]).map((c) => [String(c.slug), c]));
  let order = 0;
  for (const c of categories) {
    const existing = catBySlug.get(c.slug);
    const subs = c.groups.flatMap((g) => g.items.map((l) => ({ label: l.label, slug: l.slug, group: g.label, intro: l.intro, seoTitle: l.seoTitle })));
    if (!existing) {
      counts.categoriesToCreate++;
      if (apply) {
        await payload.create({
          collection: "categories",
          overrideAccess: true,
          data: { label: c.label, slug: c.slug, order, title: c.title, menuLine: c.menuLine, intro: c.intro, seoTitle: c.seoTitle, seoDesc: c.seoDesc, subcategories: subs },
        });
      }
    } else {
      const patch: Doc = {};
      if (emptyStr(existing.title) && c.title) patch.title = c.title;
      if (emptyStr(existing.menuLine) && c.menuLine) patch.menuLine = c.menuLine;
      if (emptyStr(existing.intro) && c.intro) patch.intro = c.intro;
      if (emptyStr(existing.seoTitle) && c.seoTitle) patch.seoTitle = c.seoTitle;
      if (emptyStr(existing.seoDesc) && c.seoDesc) patch.seoDesc = c.seoDesc;
      if (emptyArr(existing.subcategories) && subs.length) patch.subcategories = subs;
      if (Object.keys(patch).length) {
        counts.categoriesToFill++;
        if (apply) await payload.update({ collection: "categories", id: existing.id, data: patch, overrideAccess: true });
      }
    }
    order++;
  }

  // 3. Goals
  const dbGoals = await payload.find({ collection: "goals", limit: 500, depth: 0, overrideAccess: true });
  const goalSlugs = new Set((dbGoals.docs as Doc[]).map((g) => String(g.slug)));
  let gOrder = dbGoals.docs.length;
  for (const g of goals) {
    if (goalSlugs.has(g.slug)) continue;
    counts.goalsToCreate++;
    if (apply) {
      await payload.create({
        collection: "goals",
        overrideAccess: true,
        data: {
          label: g.label,
          slug: g.slug,
          group: g.group,
          blurb: g.blurb,
          seoTitle: g.seoTitle,
          order: gOrder++,
          matchTags: g.match.cats ?? [],
          matchNames: g.match.names ?? [],
          matchNameIncludes: g.match.nameIncludes ?? [],
        },
      });
    }
  }

  // 4. FAQs (only if collection is empty — never re-add deleted FAQs)
  const faqCount = await payload.count({ collection: "faqs", overrideAccess: true });
  if (faqCount.totalDocs === 0) {
    counts.faqsToCreate = FAQ.length;
    if (apply) {
      let fi = 0;
      for (const [question, answer] of FAQ) {
        await payload.create({ collection: "faqs", overrideAccess: true, data: { question, answer, order: fi++ } });
      }
    }
  }

  // 5. Pages (create missing default pages, fill only empty fields on existing)
  const dbPages = await payload.find({ collection: "pages", limit: 500, depth: 0, overrideAccess: true });
  const pageBySlug = new Map((dbPages.docs as Doc[]).map((p) => [String(p.slug), p]));
  for (const p of Object.values(DEFAULT_PAGES)) {
    const existing = pageBySlug.get(p.slug);
    if (!existing) {
      counts.pagesToCreate++;
      if (apply) {
        await payload.create({
          collection: "pages",
          overrideAccess: true,
          data: { ...p, tone: p.tone ?? "white" },
        });
      }
      continue;
    }
    const patch: Doc = {};
    for (const k of ["accent", "heading", "numeral", "intro", "heroImageFallback", "heroImageAlt", "seoTitle", "seoDesc", "body"] as const) {
      if (emptyStr(existing[k]) && p[k]) patch[k] = p[k];
    }
    for (const k of ["timeline", "cards", "steps", "gallery", "locations", "sections"] as const) {
      if (emptyArr(existing[k]) && p[k]?.length) patch[k] = p[k];
    }
    if (emptyStr(existing.listSection?.title) && emptyStr(existing.listSection?.body) && p.listSection) patch.listSection = p.listSection;
    if (emptyStr(existing.secondarySection?.title) && emptyStr(existing.secondarySection?.body) && p.secondarySection) patch.secondarySection = p.secondarySection;
    if (emptyStr(existing.cta?.label) && emptyStr(existing.cta?.note) && p.cta) patch.cta = p.cta;
    if (Object.keys(patch).length) {
      counts.pagesToFill++;
      if (apply) await payload.update({ collection: "pages", id: existing.id, data: patch, overrideAccess: true });
    }
  }

  // 6. Settings global (fill empty fields only)
  const D = defaultSite;
  const settings = (await payload.findGlobal({ slug: "settings", depth: 0, overrideAccess: true })) as Doc;
  const sPatch: Doc = {};
  if (emptyStr(settings.email)) sPatch.email = D.contact.email;
  if (emptyStr(settings.phone)) sPatch.phone = D.contact.phone;
  if (emptyStr(settings.whatsapp)) sPatch.whatsapp = D.contact.whatsappNumber;
  if (emptyStr(settings.whatsappMessage)) sPatch.whatsappMessage = D.contact.whatsappMessage;
  if (emptyStr(settings.instagram)) sPatch.instagram = D.contact.instagram;
  if (emptyStr(settings.arabicUrl)) sPatch.arabicUrl = D.contact.arabicUrl;
  if (emptyArr(settings.address)) sPatch.address = D.contact.address.map((line) => ({ line }));
  if (emptyArr(settings.hours)) sPatch.hours = D.contact.hours.map((line) => ({ line }));
  if (emptyStr(settings.seoTitle)) sPatch.seoTitle = D.seo.title;
  if (emptyStr(settings.seoDescription)) sPatch.seoDescription = D.seo.description;
  const b2bPatch: Doc = { ...(settings.b2bCard ?? {}) };
  let b2bChanged = false;
  for (const [k, v] of Object.entries(DEFAULT_PROMOS.b2bCard)) {
    if (emptyStr(b2bPatch[k])) {
      b2bPatch[k] = v;
      b2bChanged = true;
    }
  }
  if (b2bChanged) sPatch.b2bCard = b2bPatch;
  const cPatch: Doc = { ...(settings.consultPanel ?? {}) };
  let cChanged = false;
  for (const [k, v] of Object.entries(DEFAULT_PROMOS.consultPanel)) {
    if (emptyStr(cPatch[k])) {
      cPatch[k] = v;
      cChanged = true;
    }
  }
  if (cChanged) sPatch.consultPanel = cPatch;
  if (emptyArr(settings.quoteTypes)) sPatch.quoteTypes = DEFAULT_FORMS.quoteTypes.map((label) => ({ label }));
  if (emptyArr(settings.quoteLocations)) sPatch.quoteLocations = DEFAULT_FORMS.quoteLocations.map((label) => ({ label }));
  if (emptyArr(settings.quoteFrequencies)) sPatch.quoteFrequencies = DEFAULT_FORMS.quoteFrequencies.map((label) => ({ label }));
  if (emptyArr(settings.emirates)) sPatch.emirates = DEFAULT_FORMS.emirates.map((label) => ({ label }));
  const pcPatch: Doc = { ...(settings.paymentCopy ?? {}) };
  let pcChanged = false;
  for (const [k, v] of Object.entries(DEFAULT_FORMS.paymentCopy)) {
    if (emptyStr(pcPatch[k])) {
      pcPatch[k] = v;
      pcChanged = true;
    }
  }
  if (pcChanged) sPatch.paymentCopy = pcPatch;
  counts.settingsFields = Object.keys(sPatch).length;
  if (apply && counts.settingsFields) await payload.updateGlobal({ slug: "settings", data: sPatch, overrideAccess: true });

  // 7. Header global
  const header = (await payload.findGlobal({ slug: "header", depth: 0, overrideAccess: true })) as Doc;
  if (emptyArr(header.nav)) {
    counts.headerFields = 1;
    if (apply) await payload.updateGlobal({ slug: "header", data: { nav: D.nav.map((n) => ({ label: n.label, url: n.url, mega: !!n.mega })) }, overrideAccess: true });
  }

  // 8. Footer global
  const footer = (await payload.findGlobal({ slug: "footer", depth: 0, overrideAccess: true })) as Doc;
  const fPatch: Doc = {};
  if (emptyStr(footer.kicker)) fPatch.kicker = D.footer.kicker;
  if (emptyStr(footer.heading)) fPatch.heading = D.footer.heading;
  if (emptyStr(footer.headingUrl)) fPatch.headingUrl = D.footer.headingUrl;
  if (emptyArr(footer.columns)) fPatch.columns = D.footer.columns;
  if (emptyStr(footer.copyright)) fPatch.copyright = D.footer.copyright;
  counts.footerFields = Object.keys(fPatch).length;
  if (apply && counts.footerFields) await payload.updateGlobal({ slug: "footer", data: fPatch, overrideAccess: true });

  // 9. Homepage global
  const home = (await payload.findGlobal({ slug: "homepage", depth: 0, overrideAccess: true })) as Doc;
  const hPatch: Doc = {};
  const hero = { ...(home.hero ?? {}) };
  let heroChanged = false;
  const heroDefs: Record<string, unknown> = {
    media: "video",
    line1: "NATURE PROVIDES.",
    line2: "SCIENCE",
    accent: "Perfects.",
    subline: "Premium animal nutrition crafted with German-engineered precision and rooted in UAE heritage.",
    align: "right",
  };
  for (const [k, v] of Object.entries(heroDefs)) {
    if (emptyStr(hero[k])) {
      hero[k] = v;
      heroChanged = true;
    }
  }
  if (emptyStr(hero.button?.label)) {
    hero.button = { label: "Explore the range", url: "/shop" };
    heroChanged = true;
  }
  if (heroChanged) hPatch.hero = hero;
  if (emptyArr(home.sections)) {
    hPatch.sections = [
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
        slides: DEFAULT_SLIDES.map((s) => ({ kicker: s.kicker, title: s.title, text: s.text })),
      },
    ];
  }
  counts.homepageFields = Object.keys(hPatch).length;
  if (apply && counts.homepageFields) await payload.updateGlobal({ slug: "homepage", data: hPatch, overrideAccess: true });

  console.log(`\n=== Backfill CMS (${apply ? "APPLIED" : "DRY RUN"}) ===`);
  console.log(JSON.stringify(counts, null, 2));
  if (!apply) {
    console.log("\nDry run complete — NO database changes made.");
    console.log("To apply, run: node scripts/run.mjs scripts/backfill-cms.ts --apply");
  }
  process.exit(0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
