/* Shared missing-translation inspection helpers (works in server and client). */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Doc = Record<string, any>;

const hasText = (v: unknown): boolean => {
  if (typeof v === "string") return v.trim().length > 0;
  if (Array.isArray(v)) return v.length > 0;
  return v !== null && v !== undefined && String(v).trim().length > 0;
};

/** Computes which localized fields have English content but are missing in Arabic. */
export function missingArabicFields(entity: string, enDoc: Doc | null | undefined, arDoc: Doc | null | undefined): string[] {
  if (!enDoc) return [];
  const ar = arDoc ?? {};
  const missing: string[] = [];
  const check = (label: string, enVal: unknown, arVal: unknown) => {
    if (hasText(enVal) && !hasText(arVal)) missing.push(label);
  };

  switch (entity) {
    case "products": {
      check("name", enDoc.name, ar.name);
      check("lede", enDoc.lede, ar.lede);
      check("short", enDoc.short, ar.short);
      check("description", enDoc.description, ar.description);
      check("feeding", enDoc.feeding, ar.feeding);
      check("ingredients", enDoc.ingredients, ar.ingredients);
      check("benefits", enDoc.benefits, ar.benefits);
      check("specs", enDoc.specs, ar.specs);
      check("seoTitle", enDoc.seoTitle, ar.seoTitle);
      check("seoDesc", enDoc.seoDesc, ar.seoDesc);
      const enVars = Array.isArray(enDoc.variations) ? (enDoc.variations as Doc[]) : [];
      const arVars = Array.isArray(ar.variations) ? (ar.variations as Doc[]) : [];
      if (enVars.some((v, i) => hasText(v?.label) && !hasText(arVars[i]?.label))) missing.push("variations[].label");
      break;
    }
    case "categories": {
      check("label", enDoc.label, ar.label);
      check("title", enDoc.title, ar.title);
      check("menuLine", enDoc.menuLine, ar.menuLine);
      check("intro", enDoc.intro, ar.intro);
      check("seoTitle", enDoc.seoTitle, ar.seoTitle);
      check("seoDesc", enDoc.seoDesc, ar.seoDesc);
      const enSubs = Array.isArray(enDoc.subcategories) ? (enDoc.subcategories as Doc[]) : [];
      const arSubs = Array.isArray(ar.subcategories) ? (ar.subcategories as Doc[]) : [];
      if (enSubs.some((s, i) => hasText(s?.label) && !hasText(arSubs[i]?.label))) missing.push("subcategories[].label");
      break;
    }
    case "goals":
      check("label", enDoc.label, ar.label);
      check("group", enDoc.group, ar.group);
      check("blurb", enDoc.blurb, ar.blurb);
      check("seoTitle", enDoc.seoTitle, ar.seoTitle);
      break;
    case "pages":
      check("title", enDoc.title, ar.title);
      check("accent", enDoc.accent, ar.accent);
      check("heading", enDoc.heading, ar.heading);
      check("intro", enDoc.intro, ar.intro);
      check("body", enDoc.body, ar.body);
      check("timeline", enDoc.timeline, ar.timeline);
      check("cards", enDoc.cards, ar.cards);
      check("steps", enDoc.steps, ar.steps);
      check("listSection", enDoc.listSection?.title || enDoc.listSection?.body, ar.listSection?.title || ar.listSection?.body);
      check("secondarySection", enDoc.secondarySection?.title || enDoc.secondarySection?.body, ar.secondarySection?.title || ar.secondarySection?.body);
      check("locations", enDoc.locations, ar.locations);
      check("sections", enDoc.sections, ar.sections);
      check("cta.label", enDoc.cta?.label, ar.cta?.label);
      check("seoTitle", enDoc.seoTitle, ar.seoTitle);
      check("seoDesc", enDoc.seoDesc, ar.seoDesc);
      break;
    case "faqs":
      check("question", enDoc.question, ar.question);
      check("answer", enDoc.answer, ar.answer);
      break;
    case "homepage": {
      check("hero.line1", enDoc.hero?.line1, ar.hero?.line1);
      check("hero.line2", enDoc.hero?.line2, ar.hero?.line2);
      check("hero.accent", enDoc.hero?.accent, ar.hero?.accent);
      check("hero.subline", enDoc.hero?.subline, ar.hero?.subline);
      check("hero.button.label", enDoc.hero?.button?.label, ar.hero?.button?.label);
      const enBlocks = Array.isArray(enDoc.sections) ? (enDoc.sections as Doc[]) : [];
      const arBlocks = Array.isArray(ar.sections) ? (ar.sections as Doc[]) : [];
      const untranslatedBlocks = enBlocks.filter((b, i) => {
        const ab = arBlocks[i] ?? {};
        return (hasText(b.heading) && !hasText(ab.heading)) || (hasText(b.body) && !hasText(ab.body));
      });
      if (untranslatedBlocks.length) missing.push(`${untranslatedBlocks.length} section block(s)`);
      break;
    }
    case "header": {
      const enNav = Array.isArray(enDoc.nav) ? (enDoc.nav as Doc[]) : [];
      const arNav = Array.isArray(ar.nav) ? (ar.nav as Doc[]) : [];
      if (enNav.some((n, i) => hasText(n?.label) && !hasText(arNav[i]?.label))) missing.push("nav[].label");
      break;
    }
    case "footer": {
      check("kicker", enDoc.kicker, ar.kicker);
      check("heading", enDoc.heading, ar.heading);
      check("copyright", enDoc.copyright, ar.copyright);
      const enCols = Array.isArray(enDoc.columns) ? (enDoc.columns as Doc[]) : [];
      const arCols = Array.isArray(ar.columns) ? (ar.columns as Doc[]) : [];
      if (enCols.some((c, i) => hasText(c?.heading) && !hasText(arCols[i]?.heading))) missing.push("columns[].heading");
      if (
        enCols.some((c, i) => {
          const el = Array.isArray(c?.links) ? (c.links as Doc[]) : [];
          const al = Array.isArray(arCols[i]?.links) ? (arCols[i].links as Doc[]) : [];
          return el.some((l, j) => hasText(l?.label) && !hasText(al[j]?.label));
        })
      ) {
        missing.push("columns[].links[].label");
      }
      break;
    }
    case "settings":
      check("whatsappMessage", enDoc.whatsappMessage, ar.whatsappMessage);
      check("address", enDoc.address, ar.address);
      check("hours", enDoc.hours, ar.hours);
      check("seoTitle", enDoc.seoTitle, ar.seoTitle);
      check("seoDescription", enDoc.seoDescription, ar.seoDescription);
      check("b2bCard.heading", enDoc.b2bCard?.heading, ar.b2bCard?.heading);
      check("consultPanel.heading", enDoc.consultPanel?.heading, ar.consultPanel?.heading);
      check("quoteTypes", enDoc.quoteTypes, ar.quoteTypes);
      check("quoteLocations", enDoc.quoteLocations, ar.quoteLocations);
      check("quoteFrequencies", enDoc.quoteFrequencies, ar.quoteFrequencies);
      check("emirates", enDoc.emirates, ar.emirates);
      check("paymentCopy.cardLabel", enDoc.paymentCopy?.cardLabel, ar.paymentCopy?.cardLabel);
      check("paymentCopy.codLabel", enDoc.paymentCopy?.codLabel, ar.paymentCopy?.codLabel);
      check("paymentCopy.transferLabel", enDoc.paymentCopy?.transferLabel, ar.paymentCopy?.transferLabel);
      check("paymentCopy.checkoutNote", enDoc.paymentCopy?.checkoutNote, ar.paymentCopy?.checkoutNote);
      break;
  }
  return missing;
}
