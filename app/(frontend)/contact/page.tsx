import type { Metadata } from "next";
import { Suspense } from "react";
import ContactForm from "./ContactForm";
import { getArabicAvailability, getPage } from "@/lib/store";
import { getLang } from "@/lib/lang-server";
import { pageAlternates } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const [lang, ar] = await Promise.all([getLang(), getArabicAvailability()]);
  const p = await getPage("contact", lang);
  return {
    title: { absolute: p?.seoTitle || "Contact Zabeel Feed | Showrooms & distributors" },
    description: p?.seoDesc || p?.intro,
    alternates: pageAlternates("/contact", lang, ar.pages.includes("contact")),
  };
}

export default async function Contact() {
  const p = (await getPage("contact"))!;
  const offices = p.locations ?? [];

  return (
    <>
      <section className="bg-white">
        <div className="wrap pt-[calc(var(--header-h)+clamp(40px,5vw,90px))] pb-[clamp(24px,3vw,48px)]">
          <p className="label text-ink/60">Home / {p.title}</p>
          <h1 className="mt-8 md:ml-[33%] text-[clamp(38px,4.6vw,84px)] leading-[0.95]">
            <span className="serif-i block">{p.accent ?? "Get in"}</span>
            <span className="display block">{p.heading ?? "TOUCH."}</span>
          </h1>
          {p.intro && <p className="caps-sm mt-8 max-w-[440px] text-ink/70 md:ml-[33%]">{p.intro}</p>}
        </div>
      </section>
      <section className="bg-white">
        <div className="wrap grid gap-16 py-[clamp(64px,8vw,150px)] lg:grid-cols-12">
          <div className="lg:col-span-6">
            <p className="label text-ink/50 mb-8">Enquiry</p>
            <Suspense>
              <ContactForm />
            </Suspense>
          </div>
          {offices.length > 0 && (
            <div className="lg:col-span-5 lg:col-start-8">
              <p className="label text-ink/50 mb-8">Where to find us</p>
              <ul className="border-t border-ink/15">
                {offices.map((o, k) => (
                  <li key={`${o.name}-${k}`} className="grid grid-cols-2 gap-4 border-b border-ink/15 py-5">
                    <div>
                      <p className="text-[15px]">{o.name}</p>
                      {(o.lines ?? []).map((x, li) => (
                        <p key={li} className="text-[12px] text-ink/60">
                          {x.text}
                        </p>
                      ))}
                    </div>
                    {o.phone && (
                      <a href={`tel:${o.phone.replace(/\s/g, "")}`} className="text-right text-[14px] hover:text-aqua">
                        {o.phone}
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
