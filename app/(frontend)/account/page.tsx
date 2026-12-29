"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { fmt } from "@/lib/shop-utils";

type LocalOrder = { ref: string; date: string; subtotal: number; total?: number; lines: { name: string; qty: number; variant?: string }[] };
type Customer = { id: number; email: string; name?: string; phone?: string };
type DbOrder = { id: number; orderNumber: string; createdAt: string; total: number; fulfilment: string; paymentStatus: string; items: { name: string; qty: number; pack?: string }[] };

const STATUS: Record<string, string> = { new: "Received", confirmed: "Confirmed", packed: "Packed", dispatched: "Out for delivery", delivered: "Delivered", cancelled: "Cancelled" };

export default function Account() {
  const [mode, setMode] = useState<"loading" | "local" | "signin" | "register" | "in">("loading");
  const [me, setMe] = useState<Customer | null>(null);
  const [orders, setOrders] = useState<DbOrder[]>([]);
  const [local, setLocal] = useState<LocalOrder[]>([]);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  const loadOrders = useCallback(async () => {
    const r = await fetch("/api/orders?sort=-createdAt&limit=50&depth=0", { credentials: "include" });
    if (r.ok) setOrders(((await r.json()) as { docs: DbOrder[] }).docs);
  }, []);

  useEffect(() => {
    try {
      setLocal(JSON.parse(localStorage.getItem("zf-orders") || "[]"));
    } catch {}
    fetch("/api/customers/me", { credentials: "include" })
      .then(async (r) => {
        if (!r.ok) throw new Error("offline");
        const j = (await r.json()) as { user: (Customer & { collection?: string }) | null };
        if (j.user && j.user.collection === "customers") {
          setMe(j.user);
          setMode("in");
          loadOrders();
        } else setMode("signin");
      })
      .catch(() => setMode("local"));
  }, [loadOrders]);

  async function auth(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErr("");
    setBusy(true);
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    try {
      if (mode === "register") {
        const r = await fetch("/api/customers", {
          method: "POST",
          credentials: "include",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ email: f.email, password: f.password, name: f.name, phone: f.phone }),
        });
        if (!r.ok) {
          const j = await r.json().catch(() => ({}));
          throw new Error(j?.errors?.[0]?.data?.errors?.[0]?.message || j?.errors?.[0]?.message || "We couldn’t create your account.");
        }
      }
      const r = await fetch("/api/customers/login", {
        method: "POST",
        credentials: "include",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email: f.email, password: f.password }),
      });
      if (!r.ok) throw new Error("Email or password is not right.");
      const j = (await r.json()) as { user: Customer };
      setMe(j.user);
      setMode("in");
      loadOrders();
    } catch (e) {
      setErr((e as Error).message);
    }
    setBusy(false);
  }
  async function signOut() {
    await fetch("/api/customers/logout", { method: "POST", credentials: "include" });
    setMe(null);
    setOrders([]);
    setMode("signin");
  }

  return (
    <section className="bg-white">
      <div className="wrap pt-[calc(var(--header-h)+clamp(40px,5vw,90px))] pb-[clamp(80px,10vw,180px)]">
        <p className="label text-ink/60">Home / My account</p>
        <h1 className="mt-8 md:ml-[33%] text-[clamp(38px,4.6vw,84px)] leading-[0.95]">
          <span className="serif-i block">My</span>
          <span className="display block">ACCOUNT.</span>
        </h1>

        <div className="mt-16 md:ml-[33%] max-w-[640px]">
          {(mode === "signin" || mode === "register") && (
            <form onSubmit={auth} className="grid gap-6">
              <p className="label text-ink/50">{mode === "signin" ? "Sign in" : "Create an account"}</p>
              {mode === "register" && (
                <div className="grid gap-6 sm:grid-cols-2">
                  <input required name="name" placeholder="Full name" className="field" autoComplete="name" />
                  <input name="phone" placeholder="Mobile (+971…)" className="field" autoComplete="tel" />
                </div>
              )}
              <input required type="email" name="email" placeholder="Email" className="field" autoComplete="email" />
              <input required type="password" name="password" minLength={8} placeholder="Password (8 characters or more)" className="field" autoComplete={mode === "signin" ? "current-password" : "new-password"} />
              {err && <p className="text-[14px] text-red-700">{err}</p>}
              <div className="flex flex-wrap items-center gap-6">
                <button disabled={busy} className="btn btn-dark">
                  {busy ? "Please wait…" : mode === "signin" ? "Sign in" : "Create account"}
                </button>
                <button type="button" onClick={() => setMode(mode === "signin" ? "register" : "signin")} className="line-link label">
                  {mode === "signin" ? "New here? Create an account" : "I already have an account"}
                </button>
              </div>
            </form>
          )}

          {mode === "in" && me && (
            <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-ink/15 pb-6">
              <p className="text-[20px] font-light">
                Hello, <span className="serif-i">{me.name || me.email}</span>
              </p>
              <button onClick={signOut} className="line-link label">
                Sign out
              </button>
            </div>
          )}
        </div>

        <div id="orders" className="mt-16 md:ml-[33%] scroll-mt-32">
          <p className="label text-ink/50 mb-6">Order history</p>
          {mode === "in" ? (
            orders.length === 0 ? (
              <EmptyState text="No orders yet." />
            ) : (
              <ul className="border-t border-ink/15">
                {orders.map((o) => (
                  <li key={o.id} className="grid gap-2 border-b border-ink/15 py-5 sm:grid-cols-[170px_1fr_auto] sm:items-baseline">
                    <span className="label">{o.orderNumber}</span>
                    <span className="text-[14px] text-ink/75">
                      {new Date(o.createdAt).toLocaleDateString("en-AE", { day: "numeric", month: "short", year: "numeric" })} · {STATUS[o.fulfilment] ?? o.fulfilment} ·{" "}
                      {o.items.map((l) => `${l.qty} × ${l.name}`).join(", ")}
                    </span>
                    <span className="tabular-nums">{fmt(o.total)}</span>
                  </li>
                ))}
              </ul>
            )
          ) : local.length === 0 ? (
            <EmptyState text={mode === "local" ? "No orders placed on this device yet." : "Sign in to see your orders."} />
          ) : (
            <ul className="border-t border-ink/15">
              {local.map((o) => (
                <li key={o.ref} className="grid gap-2 border-b border-ink/15 py-5 sm:grid-cols-[170px_1fr_auto] sm:items-baseline">
                  <span className="label">{o.ref}</span>
                  <span className="text-[14px] text-ink/75">
                    {new Date(o.date).toLocaleDateString("en-AE", { day: "numeric", month: "short", year: "numeric" })} · {o.lines.map((l) => `${l.qty} × ${l.name}`).join(", ")}
                  </span>
                  <span className="tabular-nums">{fmt(o.total ?? o.subtotal)}</span>
                </li>
              ))}
            </ul>
          )}
          <Link href="/track-order" className="line-link label mt-10">
            Track an order
          </Link>
        </div>
      </div>
    </section>
  );
}

function EmptyState({ text }: { text: string }) {
  return (
    <div className="border-t border-ink/15 pt-8">
      <p className="text-[18px] font-light">{text}</p>
      <Link href="/shop" className="btn btn-dark mt-8">
        Go to the shop
      </Link>
    </div>
  );
}
