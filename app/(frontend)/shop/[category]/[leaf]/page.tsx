import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import PageHead from "@/components/PageHead";
import ProductGrid from "@/components/ProductGrid";
import Consult from "@/components/Consult";
import { JsonLd } from "@/components/JsonLd";
import { categories, matches } from "@/lib/catalog";
import { getArabicAvailability, getCatalog } from "@/lib/store";
import { getLang } from "@/lib/lang-server";
import { breadcrumbJsonLd, pageAlternates } from "@/lib/seo";

type P = { params: Promise<{ category: string; leaf: string }> };

export const dynamicParams = true;
export function generateStaticParams() {
  return categories.flatMap((c) => c.groups.flatMap((g) => g.items.map((l) => ({ category: c.slug, leaf: l.slug }))));
}
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const [lang, ar] = await Promise.all([getLang(), getArabicAvailability()]);
  const { getCategory, getLeaf } = await getCatalog(lang);
  const { category, leaf } = await params;
  const c = getCategory(category);
  const l = c && getLeaf(c, leaf);
  return l && c
    ? {
        title: { absolute: l.leaf.seoTitle ?? `${l.leaf.label} | Zabeel Feed` },
        description: l.leaf.intro,
        alternates: pageAlternates(`/shop/${c.slug}/${l.leaf.slug}`, lang, ar.categories.includes(c.slug)),
      }
    : {};
}

export default async function LeafPage({ params }: P) {
  const lang = await getLang();
  const { getCategory, getLeaf, productsFor } = await getCatalog(lang);
  const { category, leaf } = await params;
  const cat = getCategory(category);
  const found = cat && getLeaf(cat, leaf);
  if (!cat || !found) notFound();
  const { group, leaf: l } = found;
  const items = productsFor(l.match).filter((p) => matches(p, cat.base));

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd(
          [
            { name: "Home", path: "/" },
            { name: "Shop", path: "/shop" },
            { name: cat.label, path: `/shop/${cat.slug}` },
            { name: l.label, path: `/shop/${cat.slug}/${l.slug}` },
          ],
          lang
        )}
      />
      <PageHead
        crumbs={[{ href: "/", label: "Home" }, { href: "/shop", label: "Shop" }, { href: `/shop/${cat.slug}`, label: cat.label }, { label: l.label }]}
        accent={group.label}
        title={l.label}
        numeral={items.length || undefined}
        intro={items.length ? l.intro : undefined}
        cta={items.length ? l.label : undefined}
      />
      <section className="bg-white">
        <div className="wrap">
          <div className="no-scrollbar flex gap-2 overflow-x-auto border-t border-ink/10 pt-6">
            {group.items.map((x) => (
              <Link
                key={x.slug}
                href={`/shop/${cat.slug}/${x.slug}`}
                className={`shrink-0 border px-4 py-2 text-[13px] transition-colors ${x.slug === l.slug ? "border-ink bg-ink text-white" : "border-ink/15 hover:border-ink"}`}
              >
                {x.label}
              </Link>
            ))}
            <Link href={`/shop/${cat.slug}`} className="shrink-0 px-4 py-2 text-[13px] text-ink/60 hover:text-ink">
              All {cat.label.toLowerCase()} →
            </Link>
          </div>
        </div>
      </section>
      {items.length > 0 ? (
        <>
          <section className="bg-white">
            <div className="wrap py-[clamp(40px,5vw,90px)]">
              <ProductGrid items={items} />
            </div>
          </section>
        </>
      ) : (
        <div className="mt-[clamp(40px,5vw,90px)]">
          <Consult topic={l.label} empty body={l.intro} />
        </div>
      )}
    </>
  );
}
