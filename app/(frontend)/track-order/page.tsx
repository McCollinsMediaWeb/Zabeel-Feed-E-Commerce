"use client";
import { useSite } from "@/components/site";
import { useState } from "react";
import { fmt } from "@/lib/shop-utils";

type Result = {
  found: boolean;
  offline?: boolean;
  orderNumber?: string;
  status?: string;
  payment?: string;
  total?: number;
  placed?: string;
  courier?: string | null;
  trackingNumber?: string | null;
  trackingUrl?: string | null;
};
const STEPS = [
  ["new", "Received"],
  ["confirmed", "Confirmed"],
  ["packed", "Packed"],
  ["dispatched", "Out for delivery"],
  ["delivered", "Delivered"],
] as const;

export default function TrackOrder() {
  const contact = useSite().contact;
  const [busy, setBusy] = useState(false);
  const [res, setRes] = useState<Result | null>(null);
  const [asked, setAsked] = useState<{ ref: string; email: string } | null>(null);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget)) as { ref: string; email: string };
    setBusy(true);
    setAsked(f);
    const r = await fetch("/api/track", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(f) });
    setRes(await r.json().catch(() => ({ found: false })));
    setBusy(false);
  }
  const mail = asked
    ? `mailto:${contact.email}?subject=${encodeURIComponent("Order status " + asked.ref)}&body=${encodeURIComponent(`Order reference: ${asked.ref}\nEmail: ${asked.email}`)}`
    : `mailto:${contact.email}`;
  const step = res?.status ? STEPS.findIndex(([k]) => k === res.status) : -1;

  return (
    <section className="bg-white">
      <div className="wrap pt-[calc(var(--header-h)+clamp(40px,5vw,90px))] pb-[clamp(80px,10vw,180px)]">
        <p className="label text-ink/60">Home / Track my order</p>
        <h1 className="mt-8 md:ml-[33%] text-[clamp(38px,4.6vw,84px)] leading-[0.95]">
          <span className="serif-i block">Track my</span>
          <span className="display block">ORDER.</span>
        </h1>
        <div className="mt-14 md:ml-[33%] max-w-[560px]">
          <p className="caps-sm mb-8 text-ink/65">Enter your order number and the email you used at checkout.</p>
          <form className="grid gap-6" onSubmit={submit}>
            <input required name="ref" placeholder="Order number (e.g. ZF-261221-AB12)" className="field" />
            <input required type="email" name="email" placeholder="Email used at checkout" className="field" />
            <button disabled={busy} className="btn btn-dark justify-self-start mt-2">
              {busy ? "Checking…" : "Check status"}
            </button>
          </form>

          {res && res.found && (
            <div className="mt-12 border-t border-ink/15 pt-8">
              <p className="label text-ink/50">
                {res.orderNumber} · {res.total != null ? fmt(res.total) : ""}
              </p>
              {res.status === "cancelled" ? (
                <p className="mt-4 text-[22px] font-light">This order was cancelled.</p>
              ) : (
                <ol className="mt-6 grid grid-cols-5 gap-2">
                  {STEPS.map(([k, l], i) => (
                    <li key={k}>
                      <div className={`h-[3px] ${i <= step ? "bg-aqua" : "bg-ink/10"}`} />
                      <p className={`mt-2 text-[12px] ${i <= step ? "text-ink" : "text-ink/40"}`}>{l}</p>
                    </li>
                  ))}
                </ol>
              )}
              {res.trackingNumber && (
                <p className="mt-6 text-[15px]">
                  {res.courier ?? "Courier"} tracking: {res.trackingUrl ? <a href={res.trackingUrl} target="_blank" rel="noopener noreferrer" className="underline">{res.trackingNumber}</a> : res.trackingNumber}
                </p>
              )}
              {res.payment === "pending" && <p className="caps-sm mt-4 text-ink/60">Payment: awaiting payment.</p>}
            </div>
          )}
          {res && !res.found && (
            <div className="mt-10">
              <p className="text-[18px] font-light">
                {res.offline ? "Our team will look up your order for you." : "We couldn’t find an order with those details."}
              </p>
              <a href={mail} className="btn btn-line mt-5">
                Ask our team
              </a>
            </div>
          )}
          <p className="caps-sm mt-10 text-ink/55">Or call {contact.phone} during visiting hours.</p>
        </div>
      </div>
    </section>
  );
}
