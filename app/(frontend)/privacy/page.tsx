import type { Metadata } from "next";
import PolicyPage from "@/components/PolicyPage";
import { getArabicAvailability, getPage } from "@/lib/store";
import { getLang } from "@/lib/lang-server";
import { pageAlternates } from "@/lib/seo";

// Sections still to be supplied by the client's legal team: payment information,
// delivery and service providers, cookies, retention and security, privacy requests.
export async function generateMetadata(): Promise<Metadata> {
  const [lang, ar] = await Promise.all([getLang(), getArabicAvailability()]);
  const p = await getPage("privacy", lang);
  return {
    title: { absolute: p?.seoTitle || "Privacy policy | Zabeel Feed" },
    description: p?.seoDesc || p?.intro,
    alternates: pageAlternates("/privacy", lang, ar.pages.includes("privacy")),
  };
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
