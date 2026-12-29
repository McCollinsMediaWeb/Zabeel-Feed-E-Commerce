"use client";
import { useSite } from "@/components/site";
import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { fmt } from "@/lib/shop-utils";

type Order = { ref: string; customer: Record<string, string>; lines: { name: string; variant?: string; qty: number; price: number }[]; subtotal: number; total?: number; payment: string; stored?: boolean; paymentError?: string };

function Inner() {
  const site = useSite();
  const contact = site.contact;
  const sp = useSearchParams();
  const ref = sp.get("ref");
  const payState = sp.get("payment");
  const [o, setO] = useState<Order | null>(null);
  useEffect(() => {
    try {
      const s = localStorage.getItem("zf-last-order");
      if (s) setO(JSON.parse(s));
    } catch {}
  }, []);
  const body = o
    ? encodeURIComponent(
        `Order ${o.ref}\n\n${o.lines.map((l) => `${l.qty} × ${l.name}${l.variant ? ` (${l.variant})` : ""} — ${fmt(l.qty * l.price)}`).join("\n")}\n\nSubtotal: ${fmt(o.subtotal)}\nPayment: ${o.payment}\n\n${o.customer.name}\n${o.customer.phone}\n${o.customer.address}, ${o.customer.area}, ${o.customer.emirate}`
      )
    : "";
  return (
    <section className="bg-teal text-white min-h-[80vh]">
      <div className="wrap pt-[calc(var(--header-h)+clamp(56px,7vw,120px))] pb-[clamp(80px,10vw,160px)]">
        <p className="label text-white/70">Order received · {ref}</p>
        <h1 className="mt-8 text-[clamp(32px,4vw,72px)] leading-[0.95]">
          <span className="serif-i block text-aqua">Thank you.</span>
          <span className="display block">ORDER RECEIVED.</span>
        </h1>
        <p className="caps-sm mt-10 max-w-[480px] text-white/80">
          {payState === "paid"
            ? `Your payment was received. Our Dubai team will contact you to confirm delivery. Your reference is ${ref}.`
            : payState === "failed"
              ? `Your card payment did not go through, but your order is saved. Our team will contact you with another way to pay. Your reference is ${ref}.`
              : `Our Dubai team will check availability and contact you to confirm your order, delivery arrangements and payment details. Your reference is ${ref}.`}
        </p>
        {o?.paymentError && <p className="caps-sm mt-4 max-w-[480px] text-white/80">{o.paymentError}</p>}
        {o?.payment === "transfer" && site.payments.transferDetails && (
          <div className="mt-8 max-w-[480px] border border-white/20 p-5 text-[14px] leading-relaxed text-white/85 whitespace-pre-line">
            <p className="label mb-3 text-white/60">Bank transfer details</p>
            {site.payments.transferDetails}
          </div>
        )}
        <div className="mt-10 flex flex-wrap gap-3">
          {o && !o.stored && (
            <a href={`mailto:${contact.email}?subject=${encodeURIComponent("Order " + o.ref)}&body=${body}`} className="btn bg-white text-navy hover:bg-aqua hover:text-white">
              Email a copy to Zabeel Feed
            </a>
          )}
          <Link href="/shop" className="btn btn-line text-white hover:bg-white! hover:text-navy!">
            Continue shopping
          </Link>
        </div>
      </div>
    </section>
  );
}

export default function Success() {
  return (
    <Suspense>
      <Inner />
    </Suspense>
  );
}
