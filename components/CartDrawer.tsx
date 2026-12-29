"use client";
import Link from "next/link";
import Image from "next/image";
import { useEffect } from "react";
import { useCart } from "./cart";
import { fmt } from "@/lib/shop-utils";
import { CloseIcon } from "./icons";

export function Qty({ value, onChange, small }: { value: number; onChange: (n: number) => void; small?: boolean }) {
  return (
    <div className={`inline-flex items-center border border-ink/20 ${small ? "h-9" : "h-[54px]"}`}>
      <button type="button" onClick={() => onChange(value - 1)} className={`${small ? "w-8" : "w-12"} h-full text-lg font-light hover:text-aqua`} aria-label="Decrease quantity">
        –
      </button>
      <span className={`${small ? "w-6 text-[13px]" : "w-8"} text-center tabular-nums`}>{value}</span>
      <button type="button" onClick={() => onChange(value + 1)} className={`${small ? "w-8" : "w-12"} h-full text-lg font-light hover:text-aqua`} aria-label="Increase quantity">
        +
      </button>
    </div>
  );
}

export default function CartDrawer() {
  const { open, setOpen, lines, setQty, remove, subtotal, count } = useCart();
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [setOpen]);

  return (
    <div className={`fixed inset-0 z-[80] ${open ? "visible" : "invisible"}`} aria-hidden={!open}>
      <div onClick={() => setOpen(false)} className={`absolute inset-0 bg-navy/40 transition-opacity duration-500 ${open ? "opacity-100" : "opacity-0"}`} />
      <aside
        className={`absolute right-0 top-0 flex h-full w-full max-w-[460px] flex-col bg-white transition-transform duration-700 ease-[cubic-bezier(.2,.7,.1,1)] ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
        role="dialog"
        aria-label="Cart"
      >
        <div className="flex items-center justify-between px-8 h-[var(--header-h)] border-b border-ink/10">
          <p className="text-[22px] font-light">
            Your <span className="serif-i">order</span> <span className="label text-ink/50 ml-2">{count} {count === 1 ? "item" : "items"}</span>
          </p>
          <button onClick={() => setOpen(false)} aria-label="Close cart">
            <CloseIcon />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-8">
          {lines.length === 0 ? (
            <div className="py-20 text-center">
              <p className="text-[28px] font-light">
                Your cart is <span className="serif-i">empty.</span>
              </p>
              <p className="caps-sm mt-4 text-ink/60">Find your next feed.</p>
              <Link href="/shop" onClick={() => setOpen(false)} className="btn btn-dark mt-8">
                Explore the range
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-ink/10">
              {lines.map((l) => (
                <li key={l.key} className="flex gap-5 py-6">
                  <Link href={`/product/${l.slug}`} onClick={() => setOpen(false)} className="relative h-24 w-20 shrink-0 bg-white border border-ink/10">
                    {l.image && <Image src={l.image} alt="" fill sizes="80px" className="object-contain p-1.5" />}
                  </Link>
                  <div className="flex flex-1 flex-col">
                    <div className="flex justify-between gap-4">
                      <div>
                        <p className="text-[15px] leading-snug">{l.name}</p>
                        {l.variant && <p className="label text-ink/50 mt-1">{l.variant}</p>}
                      </div>
                      <p className="text-[14px] tabular-nums whitespace-nowrap">{fmt(l.price * l.qty)}</p>
                    </div>
                    <div className="mt-auto flex items-center justify-between pt-3">
                      <Qty small value={l.qty} onChange={(n) => setQty(l.key, n)} />
                      <button onClick={() => remove(l.key)} className="label text-ink/50 hover:text-ink underline-offset-4 hover:underline">
                        Remove
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {lines.length > 0 && (
          <div className="border-t border-ink/10 px-8 py-6">
            <div className="flex justify-between text-[15px]">
              <span>Subtotal</span>
              <span className="tabular-nums">{fmt(subtotal)}</span>
            </div>
            <p className="caps-sm mt-2 text-ink/50">Delivery availability and charges will be confirmed by our Dubai team.</p>
            <Link href="/checkout" onClick={() => setOpen(false)} className="btn btn-dark mt-5 w-full">
              Checkout
            </Link>
            <Link href="/cart" onClick={() => setOpen(false)} className="btn mt-2 w-full text-ink/70 hover:text-ink">
              View cart
            </Link>
          </div>
        )}
      </aside>
    </div>
  );
}
