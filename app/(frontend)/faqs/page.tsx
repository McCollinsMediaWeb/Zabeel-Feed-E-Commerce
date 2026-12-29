import type { Metadata } from "next";
import Link from "next/link";
import PageHead from "@/components/PageHead";
import { getFaqsDetailed, getPage } from "@/lib/store";
import { getLang } from "@/lib/lang-server";
import { localeHref } from "@/lib/i18n";

export async function generateMetadata(): Promise<Metadata> {
  const p = await getPage("faqs");
  return {
    title: { absolute: p?.seoTitle || "Animal feed FAQs | Zabeel Feed UAE" },
    description: p?.seoDesc || p?.intro,
  };
}

export default async function Faqs() {
  const lang = await getLang();
  const [faqData, page] = await Promise.all([getFaqsDetailed(lang), getPage("faqs", lang)]);
  const faqs = faqData.items;
  return (
    <>
      <PageHead
        crumbs={[{ href: localeHref(lang, "/"), label: "Home" }, { label: page?.title ?? "FAQs" }]}
        accent={page?.accent ?? "Questions,"}
        title={page?.heading ?? "Answered."}
        tone={page?.tone ?? "white"}
        intro={page?.intro}
      />
      <section className="bg-white">
        <div className="wrap grid pb-[clamp(80px,10vw,180px)] md:grid-cols-12">
          <div className="md:col-span-8 md:col-start-5 border-t border-ink/20">
            {faqs.map(([q, a]) => (
              <details key={q} className="group border-b border-ink/20 py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-[clamp(18px,1.6vw,24px)] font-light">
                  {q}
                  <span className="text-2xl font-extralight transition-transform group-open:rotate-45">+</span>
                </summary>
                <p className="mt-4 max-w-[640px] text-[15px] leading-[1.7] text-ink/75">{a}</p>
              </details>
            ))}
            <Link href={localeHref(lang, "/contact")} className="btn btn-dark mt-10">
              Ask our team
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
