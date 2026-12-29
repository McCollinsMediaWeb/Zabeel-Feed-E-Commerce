/* Admin screen /admin/translations: overview of English vs Arabic translation status. */
import Link from "next/link";
import { redirect } from "next/navigation";
import type { AdminViewServerProps } from "payload";
import { DefaultTemplate } from "@payloadcms/next/templates";
import { SetStepNav } from "@payloadcms/ui";
import { missingArabicFields } from "../translations";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Doc = Record<string, any>;

type Item = { title: string; href: string; missing: string[] };
type Section = { label: string; total: number; translated: number; items: Item[] };

export async function TranslationsView(props: AdminViewServerProps) {
  const { initPageResult, params, searchParams } = props;
  const { req, permissions, visibleEntities, locale } = initPageResult;
  const role = req.user as { role?: string; collection?: string } | null;
  if (!role || role.collection !== "users") redirect("/admin/login");
  const payload = req.payload;

  const collections = [
    { slug: "products", label: "Products", titleKey: "name" },
    { slug: "categories", label: "Categories", titleKey: "label" },
    { slug: "goals", label: "Feeding goals", titleKey: "label" },
    { slug: "pages", label: "Pages", titleKey: "title" },
    { slug: "faqs", label: "FAQs", titleKey: "question" },
  ] as const;

  const sections: Section[] = [];

  for (const col of collections) {
    const [enRes, arRes] = await Promise.all([
      payload.find({ collection: col.slug, locale: "en", fallbackLocale: false, limit: 500, depth: 0, overrideAccess: true }),
      payload.find({ collection: col.slug, locale: "ar", fallbackLocale: false, limit: 500, depth: 0, overrideAccess: true }),
    ]);
    const arMap = new Map<string | number, Doc>((arRes.docs as Doc[]).map((d) => [d.id, d]));
    const items: Item[] = [];
    let translated = 0;
    for (const enDoc of enRes.docs as Doc[]) {
      const missing = missingArabicFields(col.slug, enDoc, arMap.get(enDoc.id));
      if (missing.length === 0) translated++;
      else {
        items.push({
          title: String(enDoc[col.titleKey] || enDoc.slug || `#${enDoc.id}`),
          href: `/admin/collections/${col.slug}/${enDoc.id}?locale=ar`,
          missing,
        });
      }
    }
    sections.push({ label: col.label, total: enRes.docs.length, translated, items });
  }

  const globalList = [
    { slug: "homepage", label: "Homepage" },
    { slug: "settings", label: "Site settings" },
    { slug: "header", label: "Header and menu" },
    { slug: "footer", label: "Footer" },
  ] as const;

  const globalItems: Item[] = [];
  let gTranslated = 0;
  for (const g of globalList) {
    const [enDoc, arDoc] = await Promise.all([
      payload.findGlobal({ slug: g.slug, locale: "en", fallbackLocale: false, depth: 0, overrideAccess: true }),
      payload.findGlobal({ slug: g.slug, locale: "ar", fallbackLocale: false, depth: 0, overrideAccess: true }),
    ]);
    const missing = missingArabicFields(g.slug, enDoc as Doc, arDoc as Doc);
    if (missing.length === 0) gTranslated++;
    else globalItems.push({ title: g.label, href: `/admin/globals/${g.slug}?locale=ar`, missing });
  }
  sections.unshift({ label: "Site globals", total: globalList.length, translated: gTranslated, items: globalItems });

  const totalAll = sections.reduce((s, x) => s + x.total, 0);
  const doneAll = sections.reduce((s, x) => s + x.translated, 0);

  return (
    <DefaultTemplate
      i18n={req.i18n}
      locale={locale}
      params={params}
      payload={payload}
      permissions={permissions}
      searchParams={searchParams}
      user={req.user ?? undefined}
      visibleEntities={visibleEntities}
    >
      <SetStepNav nav={[{ label: "Translations (EN / AR)" }]} />
      <div className="zf zf-page">
        <div className="zf-head">
          <div>
            <h1>
              Arabic <em>translations.</em>
            </h1>
            <p className="zf-sub">
              {doneAll} of {totalAll} records fully translated into Arabic ({totalAll - doneAll} remaining). Shared fields (price, SKU, stock, slug, images) stay synced across EN and AR.
            </p>
          </div>
        </div>

        <div className="zf-grid zf-kpis" style={{ marginBottom: 24 }}>
          {sections.map((s) => (
            <div key={s.label} className={`zf-card zf-kpi ${s.translated < s.total ? "alert" : ""}`}>
              <div className="l">{s.label}</div>
              <div className="v">
                {s.translated}/{s.total}
              </div>
              <div className="d">{s.total - s.translated === 0 ? "All translated ✓" : `${s.total - s.translated} missing Arabic`}</div>
            </div>
          ))}
        </div>

        <div style={{ display: "grid", gap: 18 }}>
          {sections.map((s) => (
            <section key={s.label} className="zf-card">
              <div className="zf-row-head">
                <h2>
                  {s.label} ({s.translated}/{s.total})
                </h2>
                <span className="zf-muted">{s.items.length === 0 ? "Complete" : `${s.items.length} need Arabic`}</span>
              </div>
              {s.items.length === 0 ? (
                <p className="zf-empty">Every item in {s.label.toLowerCase()} has an Arabic translation.</p>
              ) : (
                <ul className="zf-list">
                  {s.items.slice(0, 120).map((it) => (
                    <li key={it.href}>
                      <Link href={it.href} style={{ flex: 1 }}>
                        <div style={{ fontWeight: 600 }}>{it.title}</div>
                        <div className="zf-muted">Missing: {it.missing.join(", ")}</div>
                      </Link>
                      <Link href={it.href} className="zf-pill new" style={{ textDecoration: "none", whiteSpace: "nowrap" }}>
                        Translate →
                      </Link>
                    </li>
                  ))}
                  {s.items.length > 120 && <li className="zf-muted">…and {s.items.length - 120} more</li>}
                </ul>
              )}
            </section>
          ))}
        </div>
      </div>
    </DefaultTemplate>
  );
}
