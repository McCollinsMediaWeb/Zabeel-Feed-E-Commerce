import { NextResponse } from "next/server";
import { getCatalog } from "@/lib/store";
import type { Lang } from "@/lib/i18n";

export async function GET(req: Request) {
  const u = new URL(req.url);
  const q = u.searchParams.get("q") ?? "";
  const lang: Lang = u.searchParams.get("lang") === "ar" ? "ar" : "en";
  const limit = Math.min(20, Number(u.searchParams.get("limit")) || 8);
  const hits = (await getCatalog(lang))
    .search(q)
    .slice(0, limit)
    .map((p) => ({ slug: p.slug, name: p.name, image: p.images[0], price: p.price, purchasable: p.purchasable }));
  return NextResponse.json(hits);
}
