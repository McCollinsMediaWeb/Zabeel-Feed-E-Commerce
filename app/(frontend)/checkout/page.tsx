"use client";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { useCart } from "@/components/cart";
import { fmt } from "@/lib/shop-utils";
import { useSite } from "@/components/site";

export default function Checkout() {
  const { lines, subtotal, clear } = useCart();
  const site = useSite();
  const router = useRouter();
  const EMIRATES = site.forms.emirates;
  const pc = site.forms.paymentCopy;
  const PAY_ALL = [
    { k: "card", l: pc.cardLabel, d: pc.cardDesc },
    { k: "cod", l: pc.codLabel, d: pc.codDesc },
    { k: "transfer", l: pc.transferLabel, d: pc.transferDesc },
  ] as const;
  // Hide card payment when N-Genius is not configured and another method (COD/bank transfer) is available.
  const PAY = PAY_ALL.filter((p) => site.payments[p.k]);
  const [pay, setPay] = useState<string>(PAY[0]?.k ?? "");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [code, setCode] = useState("");
  const [disc, setDisc] = useState<{ code: string; amount: number } | null>(null);
  const [codeMsg, setCodeMsg] = useState("");
  const idemRef = useRef<string>("");
  if (!idemRef.current && typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    idemRef.current = crypto.randomUUID();
  }
  const afterDisc = subtotal - (disc?.amount ?? 0);
  const delivery = site.payments.freeOver && afterDisc >= site.payments.freeOver ? 0 : site.payments.deliveryFee;
  const total = afterDisc + delivery;

  async function applyCode() {
    setCodeMsg("");
    const r = await fetch("/api/discount", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ code, subtotal }) });
    const j = await r.json();
    if (r.ok) {
      setDisc({ code: j.code, amount: j.amount });
      setCodeMsg(`Code ${j.code} applied.`);
    } else {
      setDisc(null);
      setCodeMsg(j.error ?? "This code is not valid");
    }
  }

  if (!site.checkout)
    return (
      <section className="wrap pt-[calc(var(--header-h)+80px)] pb-40">
        <h1 className="text-[clamp(32px,4vw,72px)] font-light leading-none">
          Ordering <span className="serif-i">by enquiry.</span>
        </h1>
        <p className="caps-sm mt-6 max-w-[480px] text-ink/70">Online ordering is paused. Call {site.contact.phone} or send us your list and our team will help.</p>
        <Link href="/contact" className="btn btn-dark mt-10">
          Contact our team
        </Link>
      </section>
    );

  if (lines.length === 0)
    return (
      <section className="wrap pt-[calc(var(--header-h)+80px)] pb-40">
        <h1 className="text-[clamp(32px,4vw,72px)] font-light leading-none">
          Checkout <span className="serif-i">is empty.</span>
        </h1>
        <Link href="/shop" className="btn btn-dark mt-10">
          Explore the range
        </Link>
      </section>
    );

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setErr("");
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    try {
      const r = await fetch("/api/checkout", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          lines: lines.map((l) => ({ slug: l.slug, variant: l.variant, qty: l.qty })),
          customer: f,
          payment: pay,
          discountCode: disc?.code,
          idempotencyKey: idemRef.current || undefined,
        }),
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error ?? "Your order could not be placed.");
      const order = { ref: j.ref, date: new Date().toISOString(), customer: f, payment: pay, lines, subtotal, total: j.total ?? total, stored: !!j.stored, paymentError: j.paymentError };
      try {
        localStorage.setItem("zf-last-order", JSON.stringify(order));
        const all = JSON.parse(localStorage.getItem("zf-orders") || "[]");
        localStorage.setItem("zf-orders", JSON.stringify([order, ...all].slice(0, 50)));
      } catch {}
      clear();
      if (j.redirect) {
        window.location.href = j.redirect;
        return;
      }
      router.push(`/checkout/success?ref=${j.ref}`);
    } catch (e) {
      setErr((e as Error).message);
      setBusy(false);
    }
  }

  return (
    <section className="bg-white">
      <div className="wrap pt-[calc(var(--header-h)+clamp(32px,4vw,72px))] pb-[clamp(80px,10vw,180px)]">
        <p className="label text-ink/60">
          <Link href="/cart" className="hover:text-aqua">Cart</Link> / Checkout
        </p>
        <h1 className="mt-6 text-[clamp(32px,4vw,72px)] leading-[0.95]">
          <span className="serif-i">Complete</span> <span className="display">YOUR ORDER.</span>
        </h1>
        <form onSubmit={submit} className="mt-14 grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-14">
            <fieldset>
              <legend className="label text-ink/50 mb-6">01 — Contact</legend>
              <div className="grid gap-x-8 gap-y-6 sm:grid-cols-2">
                <input required name="name" placeholder="Full name" className="field" autoComplete="name" />
                <input name="company" placeholder="Stable / farm / company (optional)" className="field" autoComplete="organization" />
                <input required type="email" name="email" placeholder="Email" className="field" autoComplete="email" />
                <input required type="tel" name="phone" placeholder="Mobile (+971…)" className="field" autoComplete="tel" />
              </div>
            </fieldset>
            <fieldset>
              <legend className="label text-ink/50 mb-6">02 — Delivery</legend>
              <div className="grid gap-x-8 gap-y-6 sm:grid-cols-2">
                <select required name="emirate" defaultValue="" className="field cursor-pointer">
                  <option value="" disabled>
                    Emirate
                  </option>
                  {EMIRATES.map((e) => (
                    <option key={e}>{e}</option>
                  ))}
                </select>
                <input required name="area" placeholder="Area / community" className="field" />
                <input required name="address" placeholder="Building, street or farm location" className="field sm:col-span-2" autoComplete="street-address" />
                <textarea name="notes" placeholder="Delivery notes (gate access, preferred day)" rows={2} className="field sm:col-span-2 resize-none" />
              </div>
            </fieldset>
            <fieldset>
              <legend className="label text-ink/50 mb-6">03 — Payment</legend>
              {PAY.length > 0 ? (
                <div className={`grid gap-px bg-ink/10 border border-ink/10 ${PAY.length === 3 ? "sm:grid-cols-3" : PAY.length === 2 ? "sm:grid-cols-2" : ""}`}>
                  {PAY.map((p) => (
                    <label key={p.k} className={`cursor-pointer p-5 transition-colors ${pay === p.k ? "bg-navy text-white" : "bg-white hover:bg-mist"}`}>
                      <input type="radio" name="payment" value={p.k} checked={pay === p.k} onChange={() => setPay(p.k)} className="sr-only" />
                      <span className="block text-[15px]">{p.l}</span>
                      <span className={`mt-1 block text-[12px] ${pay === p.k ? "text-white/70" : "text-ink/55"}`}>{p.d}</span>
                    </label>
                  ))}
                </div>
              ) : (
                <p className="border border-ink/15 p-5 text-[14px] text-ink/75">
                  Online payment methods are currently unavailable. Please call {site.contact.phone} or email {site.contact.email} to complete your order.
                </p>
              )}
              <p className="caps-sm mt-5 text-ink/55 max-w-[520px]">{pc.checkoutNote}</p>
            </fieldset>
          </div>

          <aside className="lg:col-span-5">
            <div className="bg-mist p-8 lg:sticky lg:top-[calc(var(--header-h)+24px)]">
              <p className="label text-ink/60">Order summary</p>
              <ul className="mt-6 divide-y divide-ink/10">
                {lines.map((l) => (
                  <li key={l.key} className="flex items-center gap-4 py-4">
                    <div className="relative h-16 w-14 shrink-0 bg-white">
                      {l.image && <Image src={l.image} alt="" fill sizes="56px" className="object-contain p-1" />}
                      <span className="absolute -right-2 -top-2 grid h-5 w-5 place-items-center rounded-full bg-navy text-[10px] text-white">{l.qty}</span>
                    </div>
                    <div className="flex-1 text-[14px]">
                      {l.name}
                      {l.variant && <span className="block label text-ink/50 mt-0.5">{l.variant}</span>}
                    </div>
                    <span className="text-[14px] tabular-nums">{fmt(l.qty * l.price)}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-4 space-y-2 border-t border-ink/15 pt-5 text-[14px]">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="tabular-nums">{fmt(subtotal)}</span>
                </div>
                {disc && (
                  <div className="flex justify-between text-aqua">
                    <span>Discount ({disc.code})</span>
                    <span className="tabular-nums">−{fmt(disc.amount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-ink/60">
                  <span>Delivery</span>
                  <span>{delivery ? fmt(delivery) : site.payments.deliveryFee || site.payments.freeOver ? "Free" : "Confirmed by our team"}</span>
                </div>
              </div>
              <div className="mt-5 flex gap-2">
                <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="Discount code" className="field flex-1 bg-transparent" />
                <button type="button" onClick={applyCode} disabled={!code} className="btn btn-line px-4">
                  Apply
                </button>
              </div>
              {codeMsg && <p className="mt-2 text-[13px] text-ink/70">{codeMsg}</p>}
              <div className="mt-5 flex justify-between border-t border-ink/15 pt-5 text-[22px] font-light">
                <span>Total</span>
                <span className="tabular-nums">{fmt(total)}</span>
              </div>
              {err && <p className="mt-4 text-[14px] text-red-700">{err}</p>}
              <button disabled={busy || !pay} className="btn btn-dark mt-8 w-full">
                {busy ? "Placing order…" : !pay ? "No payment method available" : pay === "card" && site.payments.card ? "Continue to payment" : "Place order"}
              </button>
            </div>
          </aside>
        </form>
      </div>
    </section>
  );
}
