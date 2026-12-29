import type { Metadata } from "next";
import PolicyPage from "@/components/PolicyPage";
import { getPage } from "@/lib/store";

export async function generateMetadata(): Promise<Metadata> {
  const p = await getPage("delivery-shipping");
  return { title: { absolute: p?.seoTitle || "Animal feed delivery Dubai | Zabeel Feed" }, description: p?.seoDesc || p?.intro };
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
