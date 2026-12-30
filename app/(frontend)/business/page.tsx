import type { Metadata } from "next";
import { Suspense } from "react";
import PageHead from "@/components/PageHead";
import Reveal from "@/components/Reveal";
import QuoteForm from "./QuoteForm";
import { getArabicAvailability, getPage, getSite } from "@/lib/store";
import { getLang } from "@/lib/lang-server";
import { pageAlternates } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const [lang, ar] = await Promise.all([getLang(), getArabicAvailability()]);
  const p = await getPage("business", lang);
  return {
    title: { absolute: p?.seoTitle || "Bulk and trade animal feed quotes UAE | Zabeel Feed" },
    description: p?.seoDesc || p?.intro,
    alternates: pageAlternates("/business", lang, ar.pages.includes("business")),
  };
}

export default async function Business() {
  const [p, { contact }] = await Promise.all([getPage("business"), getSite()]);
  const page = p!;
  const who = page.cards ?? [];
  const steps = page.steps ?? [];

  return (
    <>
      <PageHead
        crumbs={[{ href: "/", label: "Home" }, { label: page.title }]}
        accent={page.accent ?? "Buying for your"}
        title={page.heading ?? "Business."}
        tone={page.tone ?? "mist"}
        intro={page.intro}
      />

      {who.length > 0 && (
        <section className="bg-white">
          <div className="wrap py-[clamp(56px,7vw,120px)]">
            <div className="grid border-t border-ink/25 sm:grid-cols-2 lg:grid-cols-4">
              {who.map((item, k) => (
                <Reveal key={`${item.title}-${k}`} delay={k * 80} className={`flex min-h-[180px] flex-col border-b border-ink/15 p-4 ${k ? "lg:border-l border-ink/25" : ""}`}>
                  <span className="text-[11px]">{String(k + 1).padStart(2, "0")}</span>
                  <h2 className="mt-auto text-[clamp(18px,1.5vw,24px)] uppercase">{item.title}</h2>
                  <p className="caps-sm mt-3 text-ink/70">{item.text}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      <section id="quote" className="scroll-mt-24 bg-white">
        <div className="wrap grid gap-14 pb-[clamp(80px,10vw,180px)] lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="label text-ink/50">How it works</p>
            <ol className="mt-6 border-t border-ink/15">
              {steps.map((s, k) => (
                <li key={`${s.title}-${k}`} className="border-b border-ink/15 py-5">
                  <p className="text-[18px] font-light">
                    <span className="label mr-3 text-ink/40">{String(k + 1).padStart(2, "0")}</span>
                    {s.title}
                  </p>
                  <p className="caps-sm mt-2 text-ink/60">{s.text}</p>
                </li>
              ))}
            </ol>
            <p className="caps-sm mt-6 text-ink/60">
              Prefer to talk? Call {contact.phone} or email {contact.email}.
            </p>
          </div>
          <div className="lg:col-span-7 lg:col-start-6">
            <h2 className="mb-10 text-[clamp(26px,2.8vw,48px)] leading-[0.98]">
              <span className="serif-i">Request a</span> <span className="display">QUOTE.</span>
            </h2>
            <Suspense>
              <QuoteForm />
            </Suspense>
          </div>
        </div>
      </section>
    </>
  );
}
