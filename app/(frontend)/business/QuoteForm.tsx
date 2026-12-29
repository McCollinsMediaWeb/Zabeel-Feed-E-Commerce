"use client";
import { useSite, useMenu } from "@/components/site";
import { useState } from "react";
import { useSearchParams } from "next/navigation";


export default function QuoteForm() {
  const site = useSite();
  const contact = site.contact;
  const TYPES = site.forms.quoteTypes;
  const PLACES = site.forms.quoteLocations;
  const FREQ = site.forms.quoteFrequencies;
  const { categories } = useMenu();
  const preset = useSearchParams().get("products") ?? "";
  const [cats, setCats] = useState<string[]>([]);
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [ref, setRef] = useState("");

  const toggle = (c: string) => setCats((x) => (x.includes(c) ? x.filter((y) => y !== c) : [...x, c]));

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState("sending");
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    const body = { ...f, categories: cats };
    try {
      const r = await fetch("/api/quote", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
      const j = await r.json();
      if (!r.ok || !j.ok) throw new Error(j.error || "failed");
      setRef(j.ref || "");
      if (!j.delivered) {
        throw new Error("Could not submit your request right now. Please call us or try again shortly.");
      }
      setState("done");
    } catch {
      setState("error");
    }
  }

  if (state === "done")
    return (
      <div className="border-t border-ink/15 pt-10">
        <p className="label text-ink/50">Request received{ref ? ` · ${ref}` : ""}</p>
        <p className="mt-4 text-[clamp(26px,2.8vw,48px)] font-light leading-tight">
          Thank you. <span className="serif-i">Our sales team will be in touch.</span>
        </p>
        <p className="caps-sm mt-4 max-w-[520px] text-ink/60">
          We will review your product list and quantities and contact you with a quotation. For anything urgent, call {contact.phone}.
        </p>
      </div>
    );

  return (
    <form onSubmit={submit} className="grid gap-x-8 gap-y-6 sm:grid-cols-2">
      <input required name="company" placeholder="Company, stable or farm name" className="field" autoComplete="organization" />
      <input required name="name" placeholder="Your name" className="field" autoComplete="name" />
      <input required type="email" name="email" placeholder="Email" className="field" autoComplete="email" />
      <input required type="tel" name="phone" placeholder="Mobile or WhatsApp (+971…)" className="field" autoComplete="tel" />
      <select required name="type" defaultValue="" className="field cursor-pointer">
        <option value="" disabled>
          Type of business
        </option>
        {TYPES.map((t) => (
          <option key={t}>{t}</option>
        ))}
      </select>
      <select required name="location" defaultValue="" className="field cursor-pointer">
        <option value="" disabled>
          Delivery location
        </option>
        {PLACES.map((t) => (
          <option key={t}>{t}</option>
        ))}
      </select>

      <fieldset className="sm:col-span-2">
        <legend className="label mb-3 text-ink/50">What do you need?</legend>
        <div className="flex flex-wrap gap-2">
          {categories.map((c) => (
            <button
              type="button"
              key={c.slug}
              onClick={() => toggle(c.label)}
              aria-pressed={cats.includes(c.label)}
              className={`border px-3 py-1.5 text-[13px] transition-colors ${cats.includes(c.label) ? "border-ink bg-ink text-white" : "border-ink/20 hover:border-ink"}`}
            >
              {c.label}
            </button>
          ))}
        </div>
      </fieldset>

      <input name="products" defaultValue={preset} placeholder="Products and pack sizes (if known)" className="field sm:col-span-2" />
      <input name="quantity" placeholder="Estimated quantity, e.g. 40 bags a month" className="field" />
      <select name="frequency" defaultValue="" className="field cursor-pointer">
        <option value="" disabled>
          How often do you order?
        </option>
        {FREQ.map((t) => (
          <option key={t}>{t}</option>
        ))}
      </select>
      <textarea name="message" rows={3} placeholder="Anything else our sales team should know" className="field resize-none sm:col-span-2" />
      <input name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />

      <div className="sm:col-span-2 mt-2 flex flex-wrap items-center gap-5">
        <button disabled={state === "sending"} className="btn btn-dark">
          {state === "sending" ? "Sending…" : "Request a quote"}
        </button>
        {state === "error" && <p className="text-[13px] text-red-700">Something went wrong. Please try again or call {contact.phone}.</p>}
      </div>
    </form>
  );
}
