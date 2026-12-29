"use client";
import Link from "next/link";
import Image from "next/image";
import { Product, fmt, packSize } from "@/lib/shop-utils";
import { useCart } from "./cart";
import { ArrowNE } from "./icons";

export default function ProductCard({ p, index }: { p: Product; index?: number }) {
  const { add } = useCart();
  const size = packSize(p);
  const variable = p.variations && p.variations.length > 0;
  const fromPrice = variable ? Math.min(...p.variations!.map((v) => v.price)) : p.price;

  return (
    <article className="group relative flex flex-col bg-white">
      <Link href={`/product/${p.slug}`} className="relative block aspect-[1/1] overflow-hidden">
        {index !== undefined && <span className="label absolute left-3 top-3 z-10 text-ink/60">{String(index + 1).padStart(2, "0")}</span>}
        {size && <span className="label absolute right-3 top-3 z-10 text-ink/60">{size}</span>}
        {p.images[0] ? (
          <Image
            src={p.images[0]}
            alt={p.name}
            fill
            sizes="(min-width:1280px) 25vw, (min-width:768px) 33vw, 50vw"
            className="object-contain p-[10%] transition-transform duration-[1.2s] ease-[cubic-bezier(.2,.7,.1,1)] group-hover:scale-[1.05]"
          />
        ) : (
          <div className="absolute inset-0 grid place-items-center">
            <span className="serif-i text-[28px] text-ink/30">Zabeel</span>
          </div>
        )}
      </Link>

      <div className="flex flex-col gap-2 px-3 pb-4 pt-1 sm:flex-row sm:items-start sm:justify-between sm:gap-3 sm:px-4 sm:pb-5">
        <div className="min-w-0">
          <Link href={`/product/${p.slug}`} className="block line-clamp-2 text-[14px] sm:line-clamp-1 sm:text-[15px] leading-tight hover:text-aqua transition-colors">
            {p.name}
          </Link>
          <p className="mt-1 text-[12px] text-ink/60 tabular-nums">
            {p.purchasable ? (variable ? `From ${fmt(fromPrice)}` : fmt(p.price)) : "Price on request"}
          </p>
        </div>
        {p.purchasable && !variable ? (
          <button
            onClick={() => add({ key: String(p.id), productId: p.id, slug: p.slug, name: p.name, price: p.price, image: p.images[0], variant: size ?? undefined })}
            className="label shrink-0 pt-0.5 text-ink/70 hover:text-aqua transition-colors whitespace-nowrap"
            aria-label={`Add ${p.name} to cart`}
          >
            Add
          </button>
        ) : (
          <Link href={`/product/${p.slug}`} className="label shrink-0 inline-flex items-center gap-1 pt-0.5 text-ink/70 hover:text-aqua whitespace-nowrap">
            {p.purchasable ? "Select" : "Request price"} <ArrowNE className="w-2 h-2" />
          </Link>
        )}
      </div>
    </article>
  );
}
