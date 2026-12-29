"use client";
import { useState } from "react";

export function ImportButton() {
  const [state, setState] = useState<"idle" | "busy" | "done" | "error">("idle");
  const [msg, setMsg] = useState("");
  async function run() {
    setState("busy");
    const r = await fetch("/api/seed", { method: "POST", credentials: "include" });
    const j = await r.json().catch(() => ({}));
    if (r.ok) {
      setState("done");
      setMsg(j.message ?? "Imported.");
      setTimeout(() => window.location.reload(), 1200);
    } else {
      setState("error");
      setMsg(j.error ?? "Import failed.");
    }
  }
  return (
    <div style={{ marginTop: 16, padding: 18, borderRadius: 8, background: "var(--theme-elevation-50)" }}>
      <p style={{ margin: "0 0 10px" }}>
        Some website content has not been imported yet. Import the current website (products, categories, feeding goals, pages, FAQs, homepage, menu, footer and contact details) — existing items are skipped safely.
      </p>
      <button className="btn btn--style-primary" onClick={run} disabled={state === "busy"} type="button">
        {state === "busy" ? "Importing…" : "Import the current website"}
      </button>
      {msg && <p style={{ marginTop: 10 }}>{msg}</p>}
    </div>
  );
}
