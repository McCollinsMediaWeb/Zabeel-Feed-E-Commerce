import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import PageHead from "@/components/PageHead";
import ProductGrid from "@/components/ProductGrid";
import { JsonLd } from "@/components/JsonLd";
import { liveGoals } from "@/lib/catalog";
import { getArabicAvailability, getCatalog } from "@/lib/store";
import { getLang } from "@/lib/lang-server";
import { breadcrumbJsonLd, pageAlternates } from "@/lib/seo";
import B2BCard from "@/components/B2BCard";

export const dynamicParams = true;
type P = { params: Promise<{ slug: string }> };
export function generateStaticParams() {
  return liveGoals.map((g) => ({ slug: g.slug }));
}
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const [lang, ar] = await Promise.all([getLang(), getArabicAvailability()]);
  const { liveGoals } = await getCatalog(lang);
  const s = (await params).slug;
  const goal = liveGoals.find((x) => x.slug === s);
  return goal
    ? {
        title: { absolute: goal.seoTitle ?? `${goal.label} | Zabeel Feed` },
        description: goal.blurb,
        alternates: pageAlternates(`/goal/${goal.slug}`, lang, ar.goals.includes(goal.slug)),
      }
    : {};
}

export default async function GoalPage({ params }: P) {
  const lang = await getLang();
  const { categories, liveGoals, productsFor } = await getCatalog(lang);
  const s = (await params).slug;
  const goal = liveGoals.find((x) => x.slug === s);
  if (!goal) notFound();
  const items = productsFor(goal.match);
  const siblings = liveGoals.filter((x) => x.group === goal.group);
  const filters = categories
    .map((c) => ({ label: c.label, ids: productsFor(c.base).filter((p) => items.includes(p)).map((p) => p.id) }))
    .filter((f) => f.ids.length > 0);

  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Shop by goal", path: "/goal" }, { name: goal.label, path: `/goal/${goal.slug}` }], lang)} />
      <PageHead crumbs={[{ href: "/", label: "Home" }, { href: "/goal", label: "Shop by goal" }, { label: goal.label }]} accent={goal.group} title={goal.label} intro={goal.blurb} numeral={items.length} />
      <section className="bg-white">
        <div className="wrap">
          <div className="no-scrollbar flex gap-2 overflow-x-auto border-t border-ink/10 pt-6">
            {siblings.map((x) => (
              <Link key={x.slug} href={`/goal/${x.slug}`} className={`shrink-0 border px-4 py-2 text-[13px] transition-colors ${x.slug === goal.slug ? "border-ink bg-ink text-white" : "border-ink/15 hover:border-ink"}`}>
                {x.label}
              </Link>
            ))}
          </div>
        </div>
        <div className="wrap py-[clamp(40px,5vw,90px)]">
          <ProductGrid items={items} filters={filters.length > 1 ? filters : undefined} />
        </div>
      </section>      <B2BCard />
    </>
  );
}
