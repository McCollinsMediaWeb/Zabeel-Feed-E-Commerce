import Link from "next/link";
import type { Metadata } from "next";
import PageHead from "@/components/PageHead";
import Reveal from "@/components/Reveal";
import { ArrowNE } from "@/components/icons";
import { goalsIntro, goalsSeoTitle } from "@/lib/catalog";
import { getArabicAvailability, getCatalog, getPage } from "@/lib/store";
import { getLang } from "@/lib/lang-server";
import { pageAlternates } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const [lang, ar] = await Promise.all([getLang(), getArabicAvailability()]);
  const p = await getPage("goal", lang);
  return {
    title: { absolute: p?.seoTitle || goalsSeoTitle },
    description: p?.seoDesc || p?.intro || goalsIntro,
    alternates: pageAlternates("/goal", lang, ar.pages.includes("goal")),
  };
}

export default async function Goals() {
  const [{ goalGroups, liveGoals, productsFor }, page] = await Promise.all([getCatalog(), getPage("goal")]);
  return (
    <>
      <PageHead
        crumbs={[{ href: "/", label: "Home" }, { href: "/shop", label: "Shop" }, { label: page?.title ?? "Shop by goal" }]}
        accent={page?.accent ?? "Shop by"}
        title={page?.heading ?? "Goal"}
        tone={page?.tone ?? "mist"}
        intro={page?.intro ?? goalsIntro}
        cta={page?.title ?? "Shop by goal"}
      />
      <section className="bg-white">
        <div className="wrap py-[clamp(56px,7vw,120px)] space-y-[clamp(56px,6vw,110px)]">
          {goalGroups.map((g, gi) => {
            const list = liveGoals.filter((x) => x.group === g);
            if (!list.length) return null;
            return (
              <div key={g} className="grid gap-8 md:grid-cols-12">
                <div className="md:col-span-4">
                  <p className="label text-ink/50">{String(gi + 1).padStart(2, "0")}</p>
                  <h2 className="mt-3 text-[clamp(26px,2.8vw,48px)] font-light leading-none tracking-[-0.02em]">{g}</h2>
                </div>
                <ul className="md:col-span-8 border-t border-ink/20">
                  {list.map((x, k) => (
                    <Reveal as="li" key={x.slug} delay={k * 60} className="border-b border-ink/20">
                      <Link href={`/goal/${x.slug}`} className="group flex items-center gap-6 py-5">
                        <span className="text-[clamp(24px,2.4vw,44px)] font-light tracking-[-0.02em] transition-[color,transform] duration-500 group-hover:text-aqua group-hover:translate-x-2">{x.label}</span>
                        <span className="hidden sm:block caps-sm text-ink/50">{x.blurb}</span>
                        <span className="label ml-auto text-ink/50">{productsFor(x.match).length}</span>
                        <ArrowNE className="w-3 h-3" />
                      </Link>
                    </Reveal>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </section>
    </>
  );
}
