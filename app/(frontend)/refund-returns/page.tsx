import type { Metadata } from "next";
import PolicyPage from "@/components/PolicyPage";
import { getPage } from "@/lib/store";

export async function generateMetadata(): Promise<Metadata> {
  const p = await getPage("refund-returns");
  return { title: { absolute: p?.seoTitle || "Refunds and returns | Zabeel Feed" }, description: p?.seoDesc || p?.intro };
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
