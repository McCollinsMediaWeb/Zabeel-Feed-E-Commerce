import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import PageHead from "@/components/PageHead";
import Reveal from "@/components/Reveal";
import { getArabicAvailability, getCatalog, getPage } from "@/lib/store";
import { getLang } from "@/lib/lang-server";
import { pageAlternates } from "@/lib/seo";
import { ArrowNE } from "@/components/icons";

export async function generateMetadata(): Promise<Metadata> {
  const [lang, ar] = await Promise.all([getLang(), getArabicAvailability()]);
  const p = await getPage("our-brand", lang);
  return {
    title: { absolute: p?.seoTitle || "Premium animal feed brand UAE | Zabeel Feed" },
    description: p?.seoDesc || p?.intro,
    alternates: pageAlternates("/our-brand", lang, ar.pages.includes("our-brand")),
  };
}

export default async function Brand() {
  const [p, { featured }] = await Promise.all([getPage("our-brand"), getCatalog()]);
  const page = p!;
  const why = page.cards ?? [];

  return (
    <>
      <PageHead
        crumbs={[{ href: "/", label: "Home" }, { label: page.title }]}
        accent={page.accent ?? "Why choose"}
        title={page.heading ?? "The ZF brand."}
        tone={page.tone ?? "mist"}
        numeral={page.numeral ?? "ZF"}
        intro={page.intro}
      />
      {why.length > 0 && (
        <section className="bg-white">
          <div className="wrap py-[clamp(64px,8vw,150px)]">
            <div className="grid border-t border-ink/25 sm:grid-cols-2 lg:grid-cols-3">
              {why.map((item, k) => (
                <Reveal key={`${item.title}-${k}`} delay={(k % 3) * 80} className={`flex min-h-[220px] flex-col border-b border-ink/15 p-4 ${k % 3 ? "lg:border-l border-ink/25" : ""}`}>
                  <span className="text-[11px]">{String(k + 1).padStart(2, "0")}</span>
                  <h3 className="mt-auto text-[clamp(18px,1.5vw,26px)] uppercase">{item.title}</h3>
                  <p className="caps-sm mt-3 text-ink/70">{item.text}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}
      <section className="bg-navy text-white">
        <div className="wrap py-[clamp(64px,8vw,150px)]">
          <p className="label text-white/70">Featured feeds</p>
          <div className="mt-12 grid gap-px md:grid-cols-3">
            {featured.map((f) => (
              <Link key={f.name} href={`/product/${f.product.slug}`} className="group bg-mist text-ink">
                <div className="relative aspect-[326/333]">
                  <Image src={f.image} alt={f.name} fill sizes="33vw" className="object-contain object-bottom scale-[0.96] transition-transform duration-[1.4s] group-hover:-translate-y-2" />
                </div>
                <div className="flex items-center justify-between border-t border-ink/10 px-3 py-4">
                  <span className="text-[18px] font-light">{f.name}</span>
                  <span className="label inline-flex items-center gap-1">
                    Discover <ArrowNE className="w-2 h-2" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
