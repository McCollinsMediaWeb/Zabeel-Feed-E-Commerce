"use client";
import { useMemo, useState } from "react";
import { Product } from "@/lib/shop-utils";
import ProductCard from "./ProductCard";

const SORTS = [
  { k: "featured", l: "Featured" },
  { k: "price-asc", l: "Price low to high" },
  { k: "price-desc", l: "Price high to low" },
  { k: "az", l: "A–Z" },
];

export default function ProductGrid({ items, filters }: { items: Product[]; filters?: { label: string; ids: number[] }[] }) {
  const [sort, setSort] = useState("featured");
  const [f, setF] = useState<number | null>(null);
  const list = useMemo(() => {
    let l = f !== null && filters ? items.filter((p) => filters[f].ids.includes(p.id)) : items;
    const price = (p: Product) => (p.purchasable ? p.price : Number.MAX_SAFE_INTEGER);
    if (sort === "price-asc") l = [...l].sort((a, b) => price(a) - price(b));
    if (sort === "price-desc") l = [...l].sort((a, b) => (b.purchasable ? b.price : -1) - (a.purchasable ? a.price : -1));
    if (sort === "az") l = [...l].sort((a, b) => a.name.localeCompare(b.name));
    return l;
  }, [items, sort, f, filters]);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4 border-y border-ink/10 py-4 mb-8">
        <div className="no-scrollbar -mx-[var(--gutter)] flex w-[calc(100%+2*var(--gutter))] items-center gap-2 overflow-x-auto px-[var(--gutter)] md:mx-0 md:w-auto md:flex-wrap md:overflow-visible md:px-0">
          <span className="label shrink-0 text-ink/50 mr-2">{list.length} products</span>
          {filters?.map((x, i) => (
            <button
              key={x.label}
              onClick={() => setF(f === i ? null : i)}
              className={`shrink-0 border px-3 py-1.5 text-[12px] transition-colors ${f === i ? "border-ink bg-ink text-white" : "border-ink/15 hover:border-ink"}`}
            >
              {x.label}
            </button>
          ))}
        </div>
        <label className="flex items-center gap-3">
          <span className="label text-ink/50">Sort</span>
          <select value={sort} onChange={(e) => setSort(e.target.value)} className="bg-transparent text-[13px] outline-none cursor-pointer">
            {SORTS.map((s) => (
              <option key={s.k} value={s.k}>
                {s.l}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="grid grid-cols-2 gap-px bg-ink/10 border border-ink/10 md:grid-cols-3 xl:grid-cols-4">
        {list.map((p, i) => (
          <ProductCard key={p.id} p={p} index={i} />
        ))}
      </div>
    </div>
  );
}
