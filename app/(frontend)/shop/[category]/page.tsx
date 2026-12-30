import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import PageHead from "@/components/PageHead";
import ProductGrid from "@/components/ProductGrid";
import { JsonLd } from "@/components/JsonLd";
import { ArrowNE } from "@/components/icons";
import B2BCard from "@/components/B2BCard";
import { categories } from "@/lib/catalog";
import { getArabicAvailability, getCatalog } from "@/lib/store";
import { getLang } from "@/lib/lang-server";
import { breadcrumbJsonLd, pageAlternates } from "@/lib/seo";

export const dynamicParams = true;
export function generateStaticParams() {
  return categories.map((c) => ({ category: c.slug }));
}
export async function generateMetadata({ params }: { params: Promise<{ category: string }> }): Promise<Metadata> {
  const [lang, ar] = await Promise.all([getLang(), getArabicAvailability()]);
  const { getCategory } = await getCatalog(lang);
  const c = getCategory((await params).category);
  return c
    ? {
        title: { absolute: c.seoTitle ?? `${c.title} | Zabeel Feed` },
        description: c.seoDesc ?? c.intro,
        alternates: pageAlternates(`/shop/${c.slug}`, lang, ar.categories.includes(c.slug)),
      }
    : {};
}

export default async function CategoryPage({ params }: { params: Promise<{ category: string }> }) {
  const lang = await getLang();
  const { categories, getCategory, productsFor } = await getCatalog(lang);
  const cat = getCategory((await params).category);
  if (!cat) notFound();
  const items = productsFor(cat.base);
  const idx = categories.indexOf(cat) + 1;
  const filters = cat.groups
    .flatMap((g) => g.items)
    .map((l) => ({ label: l.label, ids: productsFor(l.match).filter((p) => items.includes(p)).map((p) => p.id) }))
    .filter((f) => f.ids.length > 0);

  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Shop", path: "/shop" }, { name: cat.label, path: `/shop/${cat.slug}` }], lang)} />
      <PageHead crumbs={[{ href: "/", label: "Home" }, { href: "/shop", label: "Shop" }, { label: cat.label }]} accent="Zabeel" title={cat.title} numeral={String(idx).padStart(2, "0")} intro={cat.intro} cta={cat.title} />

      <section className="bg-white">
        <div className="wrap">
        <div className="grid gap-px bg-ink/10 border border-ink/10 md:grid-cols-12">
          <div className="relative hidden md:block md:col-span-4 bg-white min-h-[320px]">
            <Image src={cat.image} alt={cat.title} fill sizes="33vw" className="object-cover" />
          </div>
          <div className="bg-white md:col-span-8 grid gap-x-10 gap-y-10 p-[clamp(20px,3vw,48px)] sm:grid-cols-2 lg:grid-cols-3 content-start">
            {cat.groups.map((g) => (
              <div key={g.slug}>
                <h2 className="label text-ink/50 mb-4">{g.label}</h2>
                <ul>
                  {g.items.map((l) => {
                    const n = productsFor(l.match).filter((p) => items.includes(p)).length;
                    return (
                      <li key={l.slug} className="border-t border-ink/10">
                        <Link href={`/shop/${cat.slug}/${l.slug}`} className="group flex items-center justify-between py-2.5 text-[15px] hover:text-aqua transition-colors">
                          <span>{l.label}</span>
                          <span className="label text-ink/40 group-hover:text-aqua">{n > 0 ? n : <ArrowNE className="w-2 h-2" />}</span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
            {cat.note && (
              <div>
                <h2 className="label text-ink/50 mb-4">{cat.note.label}</h2>
                <ul>
                  {cat.note.items.map((n) => (
                    <li key={n} className="border-t border-ink/10 py-2.5 text-[15px]">
                      {n}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
        </div>
      </section>

      <section className="bg-white">
        <div className="wrap py-[clamp(56px,7vw,120px)]">
          <ProductGrid items={items} filters={filters} />
        </div>
      </section>
      <B2BCard topic={cat.title} />
    </>
  );
}
