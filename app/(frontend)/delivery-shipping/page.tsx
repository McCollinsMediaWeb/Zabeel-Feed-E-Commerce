import type { Metadata } from "next";
import PolicyPage from "@/components/PolicyPage";
import { getArabicAvailability, getPage } from "@/lib/store";
import { getLang } from "@/lib/lang-server";
import { pageAlternates } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const [lang, ar] = await Promise.all([getLang(), getArabicAvailability()]);
  const p = await getPage("delivery-shipping", lang);
  return {
    title: { absolute: p?.seoTitle || "Animal feed delivery Dubai | Zabeel Feed" },
    description: p?.seoDesc || p?.intro,
    alternates: pageAlternates("/delivery-shipping", lang, ar.pages.includes("delivery-shipping")),
  };
}

export default async function DeliveryShipping() {
  const p = (await getPage("delivery-shipping"))!;
  return (
    <PolicyPage
      crumb={p.title}
      accent={p.accent ?? "Delivery and"}
      title={p.heading ?? "Shipping."}
      lead={p.intro}
      sections={(p.sections ?? []).map((s) => ({ h: s.heading, p: (s.paragraphs ?? []).map((x) => x.text) }))}
    />
  );
}
