import type { Metadata } from "next";
import PolicyPage from "@/components/PolicyPage";
import { getPage } from "@/lib/store";

// Sections still to be supplied by the client's legal team: payment information,
// delivery and service providers, cookies, retention and security, privacy requests.
export async function generateMetadata(): Promise<Metadata> {
  const p = await getPage("privacy");
  return { title: { absolute: p?.seoTitle || "Privacy policy | Zabeel Feed" }, description: p?.seoDesc || p?.intro };
}

export default async function Privacy() {
  const p = (await getPage("privacy"))!;
  return (
    <PolicyPage
      crumb={p.title}
      accent={p.accent ?? "Privacy"}
      title={p.heading ?? "Policy."}
      lead={p.intro}
      sections={(p.sections ?? []).map((s) => ({ h: s.heading, p: (s.paragraphs ?? []).map((x) => x.text) }))}
    />
  );
}
