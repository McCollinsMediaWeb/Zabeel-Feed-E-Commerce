import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import PageHead from "@/components/PageHead";
import ProductGrid from "@/components/ProductGrid";
import Reveal from "@/components/Reveal";
import { ArrowNE } from "@/components/icons";
import B2BCard from "@/components/B2BCard";
import { getArabicAvailability, getCatalog, getPage } from "@/lib/store";
import { getLang } from "@/lib/lang-server";
import { pageAlternates } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const [lang, ar] = await Promise.all([getLang(), getArabicAvailability()]);
  const p = await getPage("shop", lang);
  return {
    title: { absolute: p?.seoTitle || "Animal feed store UAE | Zabeel Feed" },
    description: p?.seoDesc || p?.intro,
    alternates: pageAlternates("/shop", lang, ar.pages.includes("shop")),
  };
}

export default async function Shop() {
  const [{ categories, liveGoals, products, productsFor }, page] = await Promise.all([getCatalog(), getPage("shop")]);
  return (
    <>
      <PageHead
        crumbs={[{ href: "/", label: "Home" }, { label: page?.title ?? "Shop" }]}
        accent={page?.accent ?? "Find yours."}
        title={page?.heading ?? "Explore the range"}
        numeral={products.length}
        intro={page?.intro ?? "Browse our animal feed store by animal, product type or feeding goal."}
        cta={page?.title ?? "Shop"}
      />

      <section className="bg-white">
        <div className="wrap">
          <div className="grid gap-px bg-ink/10 border border-ink/10 grid-cols-2 md:grid-cols-3">
            {categories.map((c, k) => (
              <Reveal key={c.slug} delay={(k % 3) * 80} className="bg-white">
                <Link href={`/shop/${c.slug}`} className="group relative block aspect-[4/3] overflow-hidden">
                  <Image src={c.image} alt={c.title} fill sizes="(min-width:768px) 33vw, 50vw" className="object-cover transition-transform duration-[1.4s] ease-[cubic-bezier(.2,.7,.1,1)] group-hover:scale-105" />
                  <div className="absolute inset-0 bg-gradient-to-t from-navy/80 via-navy/15 to-transparent" />
                  <span className="label absolute left-4 top-4 text-white/80">{String(k + 1).padStart(2, "0")}</span>
                  <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-4 lg:p-6 text-white">
                    <div>
                      <p className="text-[clamp(22px,2.4vw,44px)] font-light leading-none tracking-[-0.02em]">{c.label}</p>
                      <p className="mt-2 hidden text-[13px] text-white/75 sm:block">{c.menuLine}</p>
                      <p className="label mt-2 text-white/60">{productsFor(c.base).length} products</p>
                    </div>
                    <ArrowNE className="w-3 h-3 transition-transform duration-500 group-hover:-translate-y-1 group-hover:translate-x-1" />
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <div className="h-[clamp(56px,7vw,120px)] bg-white" />
      <B2BCard />
      <section className="bg-white">
        <div className="wrap pb-[clamp(56px,7vw,120px)]">
          <div className="flex items-end justify-between gap-6">
            <h2 className="text-[clamp(26px,2.8vw,48px)] font-light leading-none tracking-[-0.03em]">
              Shop by <span className="serif-i">goal</span>
            </h2>
            <Link href="/goal" className="line-link label">
              All goals
            </Link>
          </div>
          <p className="caps-sm mt-4 text-ink/60">Find feed by discipline, breeding stage or daily needs.</p>
          <div className="no-scrollbar mt-6 flex gap-2 overflow-x-auto pb-2">
            {liveGoals.map((g) => (
              <Link key={g.slug} href={`/goal/${g.slug}`} className="shrink-0 border border-ink/15 px-4 py-2.5 text-[13px] hover:border-ink hover:bg-ink hover:text-white transition-colors">
                {g.label}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-white">
        <div className="wrap pb-[clamp(80px,10vw,180px)]">
          <h2 className="mb-8 text-[clamp(26px,2.8vw,48px)] font-light leading-none tracking-[-0.03em]">
            All <span className="serif-i">products</span>
          </h2>
          <ProductGrid items={products} filters={categories.map((c) => ({ label: c.label, ids: productsFor(c.base).map((p) => p.id) }))} />
        </div>
      </section>
    </>
  );
}
