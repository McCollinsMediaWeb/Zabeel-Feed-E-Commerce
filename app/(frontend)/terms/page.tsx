import type { Metadata } from "next";
import PolicyPage from "@/components/PolicyPage";
import { getArabicAvailability, getPage } from "@/lib/store";
import { getLang } from "@/lib/lang-server";
import { pageAlternates } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const [lang, ar] = await Promise.all([getLang(), getArabicAvailability()]);
  const p = await getPage("terms", lang);
  return {
    title: { absolute: p?.seoTitle || "Terms and conditions | Zabeel Feed" },
    description: p?.seoDesc || p?.intro,
    alternates: pageAlternates("/terms", lang, ar.pages.includes("terms")),
  };
}

export default async function Terms() {
  const p = (await getPage("terms"))!;
  return (
    <PolicyPage
      crumb={p.title}
      accent={p.accent ?? "Terms and"}
      title={p.heading ?? "Conditions."}
      lead={p.intro}
      sections={(p.sections ?? []).map((s) => ({ h: s.heading, p: (s.paragraphs ?? []).map((x) => x.text) }))}
    />
  );
}
