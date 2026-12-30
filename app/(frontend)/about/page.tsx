import type { Metadata } from "next";
import Image from "next/image";
import PageHead from "@/components/PageHead";
import Reveal from "@/components/Reveal";
import { getArabicAvailability, getPage } from "@/lib/store";
import { getLang } from "@/lib/lang-server";
import { localeHref } from "@/lib/i18n";
import { pageAlternates } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const [lang, ar] = await Promise.all([getLang(), getArabicAvailability()]);
  const p = await getPage("about", lang);
  return {
    title: { absolute: p?.seoTitle || "Zabeel Feed mill Dubai | Our history since 1985" },
    description: p?.seoDesc || p?.intro,
    alternates: pageAlternates("/about", lang, ar.pages.includes("about")),
  };
}

export default async function About() {
  const lang = await getLang();
  const p = (await getPage("about", lang))!;
  const history = p.timeline ?? [];
  const values = p.cards ?? [];
  const heroImg = p.heroImage || p.heroImageFallback || "/img/facility.jpg";

  return (
    <>
      <PageHead crumbs={[{ href: localeHref(lang, "/"), label: "Home" }, { label: p.title }]} accent={p.accent ?? "Since"} title={p.heading ?? "1985."} tone={p.tone ?? "teal"} intro={p.intro} />
      {history.length > 0 && (
        <section className="bg-white">
          <div className="wrap py-[clamp(64px,8vw,150px)]">
            <p className="label">History</p>
            <ol className="mt-10 border-t border-ink/20">
              {history.map((item, k) => (
                <Reveal as="li" key={`${item.year}-${k}`} delay={k * 60} className="grid gap-4 border-b border-ink/20 py-8 md:grid-cols-12">
                  <span className="md:col-span-4 text-[clamp(32px,4vw,72px)] font-extralight leading-none tracking-[-0.04em]">{item.year}</span>
                  <p className="md:col-span-6 md:col-start-6 text-[15px] leading-[1.7] text-ink/80">{item.text}</p>
                </Reveal>
              ))}
            </ol>
          </div>
        </section>
      )}
      {heroImg && (
        <section className="relative h-[60vw] max-h-[720px] min-h-[360px]">
          <Image src={heroImg} alt={p.heroImageAlt ?? "Zabeel Feed facility"} fill sizes="100vw" className="object-cover" />
        </section>
      )}
      {values.length > 0 && (
        <section className="bg-mist">
          <div className="wrap py-[clamp(64px,8vw,150px)]">
            <h2 className="text-[clamp(32px,4vw,72px)] leading-[0.95]">
              <span className="serif-i block">What we</span>
              <span className="display block">BELIEVE.</span>
            </h2>
            <div className="mt-14 grid border-t border-ink/25 md:grid-cols-4">
              {values.map((v, k) => (
                <Reveal key={`${v.title}-${k}`} delay={k * 80} className={`flex min-h-[220px] flex-col p-4 ${k ? "md:border-l border-ink/25" : ""}`}>
                  <span className="text-[11px]">{String(k + 1).padStart(2, "0")}</span>
                  <h3 className="mt-auto text-[20px] uppercase">{v.title}</h3>
                  <p className="caps-sm mt-3 text-ink/70">{v.text}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
