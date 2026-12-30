import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import HeroVideo from "@/components/HeroVideo";
import { HomeSections, DEFAULT_BLOCKS, type Block } from "@/components/HomeSections";
import { getArabicAvailability, getCatalog, getHome, getSite, mediaUrl } from "@/lib/store";
import { getLang } from "@/lib/lang-server";
import { localeHref } from "@/lib/i18n";
import { pageAlternates } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const [lang, ar] = await Promise.all([getLang(), getArabicAvailability()]);
  return { alternates: pageAlternates("/", lang, ar.home) };
}

export default async function Home() {
  const lang = await getLang();
  const [home, cat, site] = await Promise.all([getHome(lang), getCatalog(lang), getSite(lang)]);
  const h = home?.hero ?? {};
  const line1 = h.line1 ?? "NATURE PROVIDES.";
  const line2 = h.line2 ?? "SCIENCE";
  const accent = h.accent ?? "Perfects.";
  const sub = h.subline ?? "Premium animal nutrition crafted with German-engineered precision and rooted in UAE heritage.";
  const btn = h.button?.label ? { label: h.button.label, url: localeHref(lang, h.button.url || "/shop") } : { label: "Explore the range", url: localeHref(lang, "/shop") };
  const image = mediaUrl(h.image);
  const imageMobile = mediaUrl(h.imageMobile) ?? image;
  const useImage = h.media === "image" && image;
  const left = h.align === "left";
  const blocks: Block[] = home?.sections?.length ? home.sections : DEFAULT_BLOCKS;

  return (
    <>
      {/* ---------------- MAIN BANNER ---------------- */}
      <section className="relative h-[max(600px,min(100svh,58vw))] overflow-hidden bg-[#c9d2d8]">
        {useImage ? (
          <>
            <Image src={image} alt={h.image?.alt || `${line1} ${line2} ${accent}`.trim()} fill priority sizes="100vw" className="hidden object-cover md:block" />
            <Image src={imageMobile!} alt={h.imageMobile?.alt || h.image?.alt || `${line1} ${line2} ${accent}`.trim()} fill priority sizes="100vw" className="object-cover md:hidden" />
          </>
        ) : (
          <HeroVideo src={mediaUrl(h.video) ?? undefined} mobile={mediaUrl(h.videoMobile) ?? mediaUrl(h.video) ?? undefined} poster={image ?? undefined} />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-white/75 via-white/10 to-transparent md:hidden" />
        <div className="wrap relative flex h-full items-end pb-14 md:items-start md:pb-0 md:pt-[min(23.5vw,43svh)]">
          <div className={`text-ink max-w-[560px] animate-[fade_1.4s_ease] ${left ? "" : "md:ml-[62%] lg:ml-[64%]"}`}>
            <h1 className="text-[clamp(36px,3.4vw,64px)] font-normal leading-[1.02] tracking-[-0.02em]">
              {line1}
              <br />
              {line2} {accent && <span className="serif-i text-[1.08em]">{accent}</span>}
            </h1>
            {sub && <p className="mt-5 max-w-[380px] text-[15px] leading-[1.55] lg:text-[16px]">{sub}</p>}
            <Link href={btn.url ?? "/shop"} className="line-link label mt-8 w-full max-w-[300px]">
              {btn.label}
            </Link>
          </div>
        </div>
      </section>

      <HomeSections blocks={blocks} cat={cat} b2b={site.b2bCards} />
    </>
  );
}
