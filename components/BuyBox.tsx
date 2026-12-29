"use client";
import { useSite } from "@/components/site";
import Link from "next/link";
import { useState } from "react";
import { Product, fmt, packSize } from "@/lib/shop-utils";
import { useCart } from "./cart";
import { Qty } from "./CartDrawer";
import { ArrowNE } from "./icons";

export default function BuyBox({ p }: { p: Product }) {
  const contact = useSite().contact;
  const { add } = useCart();
  const vars = p.variations ?? [];
  const [vi, setVi] = useState(0);
  const [qty, setQty] = useState(1);
  const v = vars[vi];
  const price = v ? v.price : p.price;
  const size = v ? v.label : packSize(p);

  if (!p.purchasable) {
    return (
      <div className="mt-10 border-t border-ink/15 pt-8">
        <p className="text-[22px] font-light">Price on request</p>
        <p className="caps-sm mt-2 text-ink/60">Contact our team to confirm price, availability and delivery arrangements.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href={`/contact?topic=${encodeURIComponent(p.name)}`} className="btn btn-dark">
            Enquire now <ArrowNE className="w-2.5 h-2.5" />
          </Link>
          <a href={contact.phoneHref} className="btn btn-line">
            Call {contact.phone}
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="mt-10 border-t border-ink/15 pt-8">
      <p className="text-[clamp(26px,2.2vw,38px)] font-light tabular-nums">{fmt(price)}</p>
      {size && <p className="label mt-2 text-ink/50">Pack size · {size}</p>}

      {vars.length > 0 && (
        <div className="mt-8">
          <p className="label text-ink/50 mb-3">Size</p>
          <div className="flex flex-wrap gap-2">
            {vars.map((x, k) => (
              <button
                key={x.id}
                onClick={() => setVi(k)}
                className={`min-w-[72px] border px-4 py-2.5 text-[13px] transition-colors ${k === vi ? "border-ink bg-ink text-white" : "border-ink/20 hover:border-ink"}`}
              >
                {x.label}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="mt-8 flex flex-wrap gap-3">
        <Qty value={qty} onChange={(n) => setQty(Math.max(1, n))} />
        <button
          onClick={() =>
            add(
              {
                key: v ? `${p.id}:${v.id}` : String(p.id),
                productId: p.id,
                slug: p.slug,
                name: p.name,
                variant: size ?? undefined,
                price,
                image: p.images[0],
              },
              qty
            )
          }
          className="btn btn-dark flex-1 min-w-[200px]"
        >
          Add to cart — {fmt(price * qty)}
        </button>
      </div>
      <ul className="mt-8 grid grid-cols-1 gap-2 caps-sm text-ink/60 sm:grid-cols-2">
        <li>— From our Margham facility in Dubai</li>
        <li>— Discuss feeding with our nutrition team</li>
        <li>
          — <Link href={`/business?products=${encodeURIComponent(p.name)}#quote`} className="underline underline-offset-4 hover:text-aqua">Ask about bulk and trade orders</Link>
        </li>
        <li>— Discuss GCC supply with our team</li>
      </ul>
    </div>
  );
}
