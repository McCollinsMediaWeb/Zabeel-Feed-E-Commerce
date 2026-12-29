import type { Metadata } from "next";
import PolicyPage from "@/components/PolicyPage";
import { getPage } from "@/lib/store";

export async function generateMetadata(): Promise<Metadata> {
  const p = await getPage("terms");
  return { title: { absolute: p?.seoTitle || "Terms and conditions | Zabeel Feed" }, description: p?.seoDesc || p?.intro };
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
