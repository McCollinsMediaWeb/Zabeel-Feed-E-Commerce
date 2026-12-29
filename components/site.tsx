"use client";
import { createContext, useContext } from "react";
import { defaultSite, type Site } from "@/lib/site";
import { tr, localeHref, type Lang } from "@/lib/i18n";

export type MenuLeaf = { slug: string; label: string };
export type MenuCat = {
  slug: string;
  label: string;
  title: string;
  intro: string;
  menuLine?: string;
  image: string;
  count: number;
  groups: { slug: string; label: string; items: MenuLeaf[] }[];
};
export type Menu = { categories: MenuCat[]; goalGroups: string[]; goals: { slug: string; label: string; group: string }[] };

const Ctx = createContext<{ site: Site; menu: Menu; lang: Lang }>({
  site: defaultSite,
  menu: { categories: [], goalGroups: [], goals: [] },
  lang: "en",
});

export function SiteProvider({ site, menu, lang = "en", children }: { site: Site; menu: Menu; lang?: Lang; children: React.ReactNode }) {
  return <Ctx.Provider value={{ site, menu, lang }}>{children}</Ctx.Provider>;
}
export const useSite = () => useContext(Ctx).site;
export const useMenu = () => useContext(Ctx).menu;
export const useLang = () => useContext(Ctx).lang;
export const useT = () => {
  const lang = useLang();
  return (text: string) => tr(lang, text);
};
export const useLocaleHref = () => {
  const lang = useLang();
  return (href: string) => localeHref(lang, href);
};

/** Light product shape returned by /api/search. */
export type Hit = { slug: string; name: string; image?: string; price: number; purchasable: boolean };
export async function searchProducts(q: string, limit = 8, lang: Lang = "en"): Promise<Hit[]> {
  if (!q.trim()) return [];
  const r = await fetch(`/api/search?q=${encodeURIComponent(q)}&limit=${limit}&lang=${lang}`);
  return r.ok ? r.json() : [];
}
