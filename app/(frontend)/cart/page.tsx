"use client";
import Link from "next/link";
import Image from "next/image";
import { useCart } from "@/components/cart";
import { Qty } from "@/components/CartDrawer";
import { fmt } from "@/lib/shop-utils";

export default function CartPage() {
  const { lines, setQty, remove, subtotal } = useCart();
  return (
    <section className="bg-white">
      <div className="wrap pt-[calc(var(--header-h)+clamp(40px,5vw,90px))] pb-[clamp(80px,10vw,180px)]">
        <p className="label text-ink/60">Shop / Cart</p>
        <h1 className="mt-8 text-[clamp(38px,4.6vw,84px)] leading-[0.95]">
          <span className="serif-i block">Your</span>
          <span className="display block">ORDER.</span>
        </h1>
        {lines.length === 0 ? (
          <div className="mt-16 border-t border-ink/15 pt-10">
            <p className="text-[20px] font-light">Your cart is empty.</p>
            <Link href="/shop" className="btn btn-dark mt-8">
              Explore the range
            </Link>
          </div>
        ) : (
          <div className="mt-16 grid gap-12 lg:grid-cols-12">
            <ul className="lg:col-span-8 border-t border-ink/15 divide-y divide-ink/10">
              {lines.map((l) => (
                <li key={l.key} className="flex gap-6 py-6">
                  <Link href={`/product/${l.slug}`} className="relative h-32 w-28 shrink-0 bg-white border border-ink/10">
                    {l.image && <Image src={l.image} alt="" fill sizes="112px" className="object-contain p-2" />}
                  </Link>
                  <div className="flex flex-1 flex-col sm:flex-row sm:items-center gap-4">
                    <div className="flex-1">
                      <Link href={`/product/${l.slug}`} className="text-[18px] font-light hover:text-aqua">
                        {l.name}
                      </Link>
                      {l.variant && <p className="label text-ink/50 mt-1">{l.variant}</p>}
                      <p className="mt-2 text-[13px] text-ink/60 tabular-nums">{fmt(l.price)} each</p>
                    </div>
                    <Qty small value={l.qty} onChange={(n) => setQty(l.key, n)} />
                    <p className="w-32 text-right tabular-nums">{fmt(l.price * l.qty)}</p>
                    <button onClick={() => remove(l.key)} className="label text-ink/50 hover:text-ink">
                      Remove
                    </button>
                  </div>
                </li>
              ))}
            </ul>
            <aside className="lg:col-span-4">
              <div className="bg-mist p-8 lg:sticky lg:top-[calc(var(--header-h)+24px)]">
                <p className="label text-ink/60">Summary</p>
                <div className="mt-6 flex justify-between text-[15px]">
                  <span>Subtotal</span>
                  <span className="tabular-nums">{fmt(subtotal)}</span>
                </div>
                <div className="mt-3 flex justify-between text-[15px] text-ink/60">
                  <span>Delivery</span>
                  <span>Confirmed by our team</span>
                </div>
                <div className="mt-6 flex justify-between border-t border-ink/15 pt-6 text-[20px] font-light">
                  <span>Total</span>
                  <span className="tabular-nums">{fmt(subtotal)}</span>
                </div>
                <p className="caps-sm mt-3 text-ink/50">Delivery availability and charges will be confirmed by our Dubai team.</p>
                <Link href="/checkout" className="btn btn-dark mt-8 w-full">
                  Checkout
                </Link>
                <Link href="/shop" className="btn mt-2 w-full text-ink/60 hover:text-ink">
                  Continue shopping
                </Link>
              </div>
            </aside>
          </div>
        )}
      </div>
    </section>
  );
}
