import type { Metadata } from "next";
import PolicyPage from "@/components/PolicyPage";
import { getArabicAvailability, getPage } from "@/lib/store";
import { getLang } from "@/lib/lang-server";
import { pageAlternates } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const [lang, ar] = await Promise.all([getLang(), getArabicAvailability()]);
  const p = await getPage("refund-returns", lang);
  return {
    title: { absolute: p?.seoTitle || "Refunds and returns | Zabeel Feed" },
    description: p?.seoDesc || p?.intro,
    alternates: pageAlternates("/refund-returns", lang, ar.pages.includes("refund-returns")),
  };
}

export default async function RefundReturns() {
  const p = (await getPage("refund-returns"))!;
  return (
    <PolicyPage
      crumb={p.title}
      accent={p.accent ?? "Refunds and"}
      title={p.heading ?? "Returns."}
      lead={p.intro}
      sections={(p.sections ?? []).map((s) => ({ h: s.heading, p: (s.paragraphs ?? []).map((x) => x.text) }))}
    />
  );
}
