"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

type Kind = "orders" | "quotes";
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Doc = Record<string, any>;

const CFG = {
  orders: {
    field: "fulfilment",
    cols: [
      ["new", "New"],
      ["confirmed", "Confirmed"],
      ["packed", "Packed"],
      ["dispatched", "Out for delivery"],
      ["delivered", "Delivered"],
      ["cancelled", "Cancelled"],
    ],
    hideable: ["cancelled"],
  },
  quotes: {
    field: "status",
    cols: [
      ["new", "New"],
      ["contacted", "Contacted"],
      ["quoted", "Quotation sent"],
      ["won", "Won"],
      ["lost", "Lost"],
    ],
    hideable: ["lost"],
  },
} as const;

const aed = (n: number) => "AED " + Math.round(n || 0).toLocaleString("en-US");
function ago(iso: string) {
  const m = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (m < 60) return `${Math.max(1, m)} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} h ago`;
  const d = Math.round(h / 24);
  return d === 1 ? "yesterday" : `${d} days ago`;
}

function query(kind: Kind) {
  const since = new Date(Date.now() - 21 * 86_400_000).toISOString();
  const open = kind === "orders" ? "new,confirmed,packed,dispatched" : "new,contacted,quoted";
  const f = CFG[kind].field;
  return `/api/${kind}?depth=0&limit=500&sort=-createdAt&where[or][0][${f}][in]=${open}&where[or][1][createdAt][greater_than_equal]=${encodeURIComponent(since)}`;
}

export function Board({ kind }: { kind: Kind }) {
  const cfg = CFG[kind];
  const [docs, setDocs] = useState<Doc[] | null>(null);
  const [q, setQ] = useState("");
  const [showAll, setShowAll] = useState(false);
  const [over, setOver] = useState<string | null>(null);
  const [saving, setSaving] = useState<Set<string | number>>(new Set());
  const [toast, setToast] = useState("");
  const dragId = useRef<string | null>(null);

  const load = useCallback(async () => {
    const r = await fetch(query(kind), { credentials: "include" });
    if (r.ok) setDocs(((await r.json()) as { docs: Doc[] }).docs);
    else setDocs([]);
  }, [kind]);

  useEffect(() => {
    load();
    const t = setInterval(load, 60_000);
    return () => clearInterval(t);
  }, [load]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  async function move(id: string | number, to: string) {
    const d = docs?.find((x) => x.id === id);
    if (!d || d[cfg.field] === to) return;
    const from = d[cfg.field];
    setDocs((all) => all?.map((x) => (x.id === id ? { ...x, [cfg.field]: to } : x)) ?? null);
    setSaving((s) => new Set(s).add(id));
    const r = await fetch(`/api/${kind}/${id}`, {
      method: "PATCH",
      credentials: "include",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ [cfg.field]: to }),
    });
    setSaving((s) => {
      const n = new Set(s);
      n.delete(id);
      return n;
    });
    const label = cfg.cols.find(([k]) => k === to)?.[1];
    if (r.ok) setToast(`${kind === "orders" ? d.orderNumber : d.company} moved to ${label}`);
    else {
      setDocs((all) => all?.map((x) => (x.id === id ? { ...x, [cfg.field]: from } : x)) ?? null);
      setToast(r.status === 403 ? "Your role can’t change this." : "Couldn’t save. Please try again.");
    }
  }

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!docs) return [];
    if (!s) return docs;
    return docs.filter((d) => JSON.stringify([d.orderNumber, d.name, d.email, d.phone, d.company, d.ref, d.products]).toLowerCase().includes(s));
  }, [docs, q]);

  const cols = cfg.cols.filter(([k]) => showAll || !(cfg.hideable as readonly string[]).includes(k));

  return (
    <div className="zf">
      <div className="zf-head">
        <div>
          <h1>
            {kind === "orders" ? "Order" : "Quote"} <em>board</em>
          </h1>
          <p className="zf-sub">
            {kind === "orders"
              ? "Drag an order to its next step. Customers see the same status on Track my order."
              : "Drag a request as it moves forward. Open a card to add notes or the quoted value."}
          </p>
        </div>
        <div className="zf-tools">
          <input type="search" placeholder={kind === "orders" ? "Search name, phone, order number" : "Search company, name, product"} value={q} onChange={(e) => setQ(e.target.value)} />
          <label>
            <input type="checkbox" checked={showAll} onChange={(e) => setShowAll(e.target.checked)} /> Show {kind === "orders" ? "cancelled" : "lost"}
          </label>
        </div>
      </div>

      {docs === null ? (
        <p className="zf-empty">Loading…</p>
      ) : (
        <div className="zf-board">
          {cols.map(([key, label]) => {
            const items = filtered.filter((d) => (d[cfg.field] ?? "new") === key);
            const total = items.reduce((s, d) => s + (Number(kind === "orders" ? d.total : d.quotedValue) || 0), 0);
            return (
              <section
                key={key}
                className={`zf-col ${over === key ? "over" : ""}`}
                onDragOver={(e) => {
                  e.preventDefault();
                  setOver(key);
                }}
                onDragLeave={() => setOver((o) => (o === key ? null : o))}
                onDrop={(e) => {
                  e.preventDefault();
                  setOver(null);
                  const id = dragId.current ?? e.dataTransfer.getData("text/plain");
                  dragId.current = null;
                  const doc = docs.find((d) => String(d.id) === id);
                  if (doc) move(doc.id, key);
                }}
              >
                <div className="zf-col-head">
                  {label} <span>{items.length}{total ? ` · ${aed(total)}` : ""}</span>
                </div>
                {items.map((d) => (
                  <article
                    key={d.id}
                    className={`zf-ticket ${saving.has(d.id) ? "saving" : ""}`}
                    draggable
                    onDragStart={(e) => {
                      dragId.current = String(d.id);
                      e.dataTransfer.effectAllowed = "move";
                      e.dataTransfer.setData("text/plain", String(d.id));
                    }}
                    onDragEnd={() => setOver(null)}
                  >
                    {kind === "orders" ? (
                      <>
                        <div className="t">
                          <a href={`/admin/collections/orders/${d.id}`}>{d.name}</a>
                          <span className="zf-num">{aed(d.total)}</span>
                        </div>
                        <div className="m">
                          {d.orderNumber}
                          {d.address?.emirate ? ` · ${d.address.emirate}` : ""}
                          <br />
                          {((d.items ?? []) as Doc[])
                            .slice(0, 3)
                            .map((i) => `${i.qty} × ${i.name}${i.pack ? ` ${i.pack}` : ""}`)
                            .join(", ")}
                          {(d.items?.length ?? 0) > 3 ? ` +${d.items.length - 3} more` : ""}
                        </div>
                        <div className="f">
                          <span className={`zf-pill ${d.paymentStatus}`}>{d.paymentStatus === "paid" ? "Paid" : d.paymentStatus === "failed" ? "Payment failed" : d.paymentStatus === "refunded" ? "Refunded" : "Awaiting payment"}</span>
                          <span className="zf-muted">{ago(d.createdAt)}</span>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="t">
                          <a href={`/admin/collections/quotes/${d.id}`}>{d.company}</a>
                          {d.quotedValue ? <span className="zf-num">{aed(d.quotedValue)}</span> : null}
                        </div>
                        <div className="m">
                          {d.name}
                          {d.type ? ` · ${d.type}` : ""}
                          {d.location ? ` · ${d.location}` : ""}
                          {d.products ? (
                            <>
                              <br />
                              {String(d.products).slice(0, 90)}
                            </>
                          ) : null}
                          {d.quantity ? <><br />Qty: {d.quantity}</> : null}
                        </div>
                        <div className="f">
                          <span className="zf-muted">{d.ref}</span>
                          <span className="zf-muted">{ago(d.createdAt)}</span>
                        </div>
                      </>
                    )}
                    <div className="f">
                      <select aria-label="Move to" value={d[cfg.field] ?? "new"} onChange={(e) => move(d.id, e.target.value)}>
                        {cfg.cols.map(([k, l]) => (
                          <option key={k} value={k}>
                            {k === d[cfg.field] ? l : `Move to: ${l}`}
                          </option>
                        ))}
                      </select>
                      {kind === "orders" && d.phone ? (
                        <a className="zf-muted" href={`https://wa.me/${String(d.phone).replace(/[^\d]/g, "")}`} target="_blank" rel="noopener noreferrer">
                          WhatsApp
                        </a>
                      ) : kind === "quotes" && d.phone ? (
                        <a className="zf-muted" href={`tel:${d.phone}`}>
                          Call
                        </a>
                      ) : null}
                    </div>
                  </article>
                ))}
                {!items.length && <p className="zf-muted" style={{ padding: "8px 6px" }}>Nothing here</p>}
              </section>
            );
          })}
        </div>
      )}
      {toast && <div className="zf-toast">{toast}</div>}
    </div>
  );
}
