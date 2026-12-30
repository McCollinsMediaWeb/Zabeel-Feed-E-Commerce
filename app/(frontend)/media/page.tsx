import type { Metadata } from "next";
import Image from "next/image";
import PageHead from "@/components/PageHead";
import Reveal from "@/components/Reveal";
import { getArabicAvailability, getPage } from "@/lib/store";
import { getLang } from "@/lib/lang-server";
import { pageAlternates } from "@/lib/seo";

const SPAN: Record<string, string> = {
  wide: "md:col-span-8 aspect-[16/9]",
  tall: "md:col-span-4 aspect-[4/5] md:aspect-auto",
  half: "md:col-span-6 aspect-[16/10]",
  normal: "md:col-span-5 aspect-[4/3]",
};

export async function generateMetadata(): Promise<Metadata> {
  const [lang, ar] = await Promise.all([getLang(), getArabicAvailability()]);
  const p = await getPage("media", lang);
  return {
    title: { absolute: p?.seoTitle || "Zabeel Feed facility Margham | Gallery" },
    description: p?.seoDesc || p?.intro,
    alternates: pageAlternates("/media", lang, ar.pages.includes("media")),
  };
}

export default async function Media() {
  const p = (await getPage("media"))!;
  const imgs = (p.gallery ?? []).filter((im) => im.fallbackUrl);

  return (
    <>
      <PageHead
        crumbs={[{ href: "/", label: "Home" }, { label: p.title }]}
        accent={p.accent ?? "In"}
        title={p.heading ?? "Perspective."}
        numeral={p.numeral ?? String(imgs.length).padStart(2, "0")}
        intro={p.intro}
      />
      <section className="bg-white">
        <div className="wrap grid gap-4 pb-[clamp(80px,10vw,180px)] md:grid-cols-12">
          {imgs.map((im, k) => (
            <Reveal key={`${im.fallbackUrl}-${k}`} delay={(k % 2) * 100} className={`group relative overflow-hidden bg-mist ${SPAN[im.layout] ?? SPAN.normal}`}>
              <Image src={im.fallbackUrl} alt={im.caption} fill sizes="(min-width:768px) 60vw, 100vw" className="object-cover transition-transform duration-[1.6s] group-hover:scale-105" />
              {im.caption && <span className="label absolute bottom-4 left-4 text-white drop-shadow">{im.caption}</span>}
            </Reveal>
          ))}
        </div>
      </section>
    </>
  );
}
