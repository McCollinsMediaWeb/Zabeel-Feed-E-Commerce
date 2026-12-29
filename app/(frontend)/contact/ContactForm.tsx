"use client";
import { useState } from "react";
import { useSearchParams } from "next/navigation";

export default function ContactForm() {
  const topic = useSearchParams().get("topic") ?? "";
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [err, setErr] = useState("");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState("sending");
    setErr("");
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    try {
      const r = await fetch("/api/contact", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(f),
      });
      const j = (await r.json().catch(() => ({}))) as { ok?: boolean; delivered?: boolean; error?: string };
      if (!r.ok || !j.ok || !j.delivered) {
        throw new Error(j.error || "Could not send your enquiry right now. Please try again shortly.");
      }
      setState("sent");
    } catch (e) {
      setErr((e as Error).message);
      setState("error");
    }
  }

  return state === "sent" ? (
    <div className="py-10" role="status">
      <p className="text-[clamp(26px,2.8vw,48px)] font-light leading-tight">
        Thank you <span className="serif-i">for your enquiry.</span>
      </p>
      <p className="caps-sm mt-4 text-ink/60">Your message has been sent. Our team will review it and contact you.</p>
    </div>
  ) : (
    <form onSubmit={submit} className="grid gap-x-8 gap-y-6 sm:grid-cols-2">
      <input required name="name" placeholder="Name" className="field" autoComplete="name" />
      <input required type="email" name="email" placeholder="Email" className="field" autoComplete="email" />
      <input name="phone" type="tel" placeholder="Phone" className="field" autoComplete="tel" />
      <input name="topic" defaultValue={topic} placeholder="Product or topic" className="field" />
      <textarea required name="message" rows={4} placeholder="Message" className="field sm:col-span-2 resize-none" />
      <input name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      {err && <p role="alert" className="sm:col-span-2 text-[13px] text-red-700">{err}</p>}
      <button disabled={state === "sending"} className="btn btn-dark sm:col-span-2 justify-self-start mt-4">
        {state === "sending" ? "Sending…" : "Send enquiry"}
      </button>
    </form>
  );
}
