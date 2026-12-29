import type { Metadata } from "next";
import ProductGrid from "@/components/ProductGrid";
import { getCatalog } from "@/lib/store";

export const metadata: Metadata = { title: "Search", robots: { index: false } };

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const q = (await searchParams).q ?? "";
  const items = (await getCatalog()).search(q);
  return (
    <section className="bg-white">
      <div className="wrap pt-[calc(var(--header-h)+clamp(40px,5vw,90px))] pb-[clamp(80px,10vw,180px)]">
        <p className="label text-ink/60">Search</p>
        <h1 className="mt-6 mb-12 text-[clamp(32px,4vw,72px)] font-light leading-none tracking-[-0.03em]">
          <span className="serif-i">“{q}”</span>
        </h1>
        {items.length ? <ProductGrid items={items} /> : <p className="text-[18px] font-light text-ink/70">No products found. Try “oats”, “electrolyte”, “camel” or “hay”.</p>}
      </div>
    </section>
  );
}
