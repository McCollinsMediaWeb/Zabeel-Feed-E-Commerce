import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import PageHead from "@/components/PageHead";
import { getArabicAvailability, getPage } from "@/lib/store";
import { getLang } from "@/lib/lang-server";
import { localeHref } from "@/lib/i18n";
import { pageAlternates } from "@/lib/seo";

type P = { params: Promise<{ rest: string[] }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { rest } = await params;
  if (rest.length !== 1) return {};
  const [lang, ar] = await Promise.all([getLang(), getArabicAvailability()]);
  const p = await getPage(rest[0]!, lang);
  return p
    ? {
        title: { absolute: p.seoTitle || `${p.title} | Zabeel Feed` },
        description: p.seoDesc || p.intro,
        alternates: pageAlternates(`/${rest[0]!}`, lang, ar.pages.includes(rest[0]!)),
      }
    : {};
}

export default async function CatchAll({ params }: P) {
  const { rest } = await params;
  if (rest.length !== 1) notFound();
  const lang = await getLang();
  const p = await getPage(rest[0]!, lang);
  if (!p) notFound();
  const paragraphs = (p.body ?? "").split(/\n\s*\n/).map((s) => s.trim()).filter(Boolean);
  const hero = p.heroImage || p.heroImageFallback;

  return (
    <>
      <PageHead crumbs={[{ href: localeHref(lang, "/"), label: "Home" }, { label: p.title }]} accent={p.accent ?? ""} title={p.heading ?? p.title} numeral={p.numeral} tone={p.tone ?? "white"} intro={p.intro} />
      {hero && (
        <section className="relative h-[50vw] max-h-[640px] min-h-[300px]">
          <Image src={hero} alt={p.heroImageAlt ?? p.title} fill sizes="100vw" className="object-cover" />
        </section>
      )}
      <section className="bg-white">
        <div className="wrap py-[clamp(56px,7vw,120px)] max-w-[760px] space-y-6">
          {paragraphs.map((text, i) => (
            <p key={i} className="text-[16px] leading-[1.75] text-ink/80">
              {text}
            </p>
          ))}
          {p.cta?.label && p.cta?.url && (
            <div className="pt-4">
              <Link href={p.cta.url} className="btn btn-dark">
                {p.cta.label}
              </Link>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
