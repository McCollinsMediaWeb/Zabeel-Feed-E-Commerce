import Link from "next/link";
import type { Metadata } from "next";
import PageHead from "@/components/PageHead";
import Reveal from "@/components/Reveal";
import { getArabicAvailability, getPage } from "@/lib/store";
import { getLang } from "@/lib/lang-server";
import { pageAlternates } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const [lang, ar] = await Promise.all([getLang(), getArabicAvailability()]);
  const p = await getPage("services", lang);
  return {
    title: { absolute: p?.seoTitle || "Animal nutrition consultation UAE | Zabeel Feed" },
    description: p?.seoDesc || p?.intro,
    alternates: pageAlternates("/services", lang, ar.pages.includes("services")),
  };
}

function splitTitle(raw?: string) {
  const lines = (raw ?? "").split("\n").map((s) => s.trim()).filter(Boolean);
  if (lines.length >= 2) return [lines[0], lines.slice(1).join(" ")];
  const parts = (lines[0] ?? "").split(" ");
  if (parts.length >= 2) return [parts[0], parts.slice(1).join(" ")];
  return [lines[0] ?? "", ""];
}

export default async function Services() {
  const p = (await getPage("services"))!;
  const panels = [p.listSection, p.secondarySection].filter((x) => x && (x.title || x.body));

  return (
    <>
      <PageHead
        crumbs={[{ href: "/", label: "Home" }, { label: p.title }]}
        accent={p.accent ?? "Beyond"}
        title={p.heading ?? "The bag."}
        numeral={p.numeral ?? "02"}
        intro={p.intro}
      />
      {panels.length > 0 && (
        <section className="bg-white">
          <div className="wrap grid gap-px bg-ink/15 border-y border-ink/15 md:grid-cols-2">
            {panels.map((sec, idx) => {
              const [top, bottom] = splitTitle(sec?.title);
              return (
                <Reveal key={idx} delay={idx * 120} className="bg-white p-[clamp(24px,4vw,64px)]">
                  <span className="label text-ink/50">{String(idx + 1).padStart(2, "0")}</span>
                  <h2 className="mt-10 text-[clamp(26px,2.8vw,48px)] leading-none">
                    {top && <span className="serif-i block">{top}</span>}
                    {bottom && <span className="display block uppercase">{bottom}</span>}
                  </h2>
                  {sec?.body && <p className="mt-8 text-[15px] leading-[1.7] text-ink/80 max-w-[520px]">{sec.body}</p>}
                  {(sec?.items?.length ?? 0) > 0 && (
                    <ul className="mt-6 space-y-2 text-[14px] text-ink/75">
                      {sec!.items!.map((q, k) => (
                        <li key={k} className="flex gap-3">
                          <span className="text-aqua">—</span>
                          {q.text}
                        </li>
                      ))}
                    </ul>
                  )}
                </Reveal>
              );
            })}
          </div>
        </section>
      )}
      <section className="bg-white">
        <div className="wrap flex flex-col items-start gap-6 py-[clamp(56px,7vw,120px)] md:flex-row md:items-center md:justify-between">
          <p className="max-w-[560px] text-[clamp(20px,1.8vw,28px)] font-light leading-snug">
            {p.cta?.note || "Tell our team about your animals, feeding programme or testing requirements."}
          </p>
          <Link href={p.cta?.url || "/contact?topic=Services"} className="btn btn-dark shrink-0">
            {p.cta?.label || "Discuss your needs"}
          </Link>
        </div>
      </section>
    </>
  );
}
