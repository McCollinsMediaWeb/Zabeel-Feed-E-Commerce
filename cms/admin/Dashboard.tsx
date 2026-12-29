/* Zabeel Feed admin home: sales overview. Server component, reads straight from the database. */
import Link from "next/link";
import type { Payload } from "payload";
import { ImportButton } from "./ImportButton";
import { missingArabicFields } from "../translations";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Doc = Record<string, any>;
type Props = { payload: Payload; user?: { name?: string; email?: string } | null; searchParams?: Record<string, string | string[] | undefined> | Promise<Record<string, string | string[] | undefined>> };

const DAY = 86_400_000;
const aed = (n: number) => "AED " + Math.round(n).toLocaleString("en-US");
const aedShort = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(n >= 10000 ? 0 : 1)}k` : String(Math.round(n)));
const STATUS: Record<string, string> = { new: "New", confirmed: "Confirmed", packed: "Packed", dispatched: "Out for delivery", delivered: "Delivered", cancelled: "Cancelled" };
const QSTATUS = [
  ["new", "New"],
  ["contacted", "Contacted"],
  ["quoted", "Quotation sent"],
  ["won", "Won"],
  ["lost", "Lost"],
] as const;

function change(cur: number, prev: number) {
  if (!prev) return cur ? { t: "New this period", c: "zf-up" } : { t: "No change", c: "" };
  const p = ((cur - prev) / prev) * 100;
  return { t: `${p >= 0 ? "▲" : "▼"} ${Math.abs(p).toFixed(0)}% vs previous`, c: p >= 0 ? "zf-up" : "zf-down" };
}

function greeting() {
  const h = Number(new Date().toLocaleString("en-US", { timeZone: "Asia/Dubai", hour: "numeric", hour12: false }));
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
}

/* Daily revenue bars, drawn as SVG. */
function RevenueChart({ days, W = 720, H = 230, fs = 11, className }: { days: { d: Date; rev: number; n: number }[]; W?: number; H?: number; fs?: number; className?: string }) {
  const L = fs * 4.2,
    B = 26,
    T = 10;
  const max = Math.max(...days.map((x) => x.rev), 1);
  const nice = (() => {
    const p = Math.pow(10, Math.floor(Math.log10(max)));
    return Math.ceil(max / p) * p;
  })();
  const bw = (W - L) / days.length;
  const y = (v: number) => T + (H - T - B) * (1 - v / nice);
  const every = Math.ceil(days.length / (W < 500 ? 4 : 7));
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Revenue per day" className={className}>
      {[0, 0.25, 0.5, 0.75, 1].map((f) => (
        <g key={f}>
          <line x1={L} x2={W} y1={y(nice * f)} y2={y(nice * f)} stroke="#e4e7ec" strokeDasharray={f ? "3 4" : undefined} />
          <text x={L - 8} y={y(nice * f) + 4} fontSize={fs} textAnchor="end" fill="#5b6478">
            {aedShort(nice * f)}
          </text>
        </g>
      ))}
      {days.map((x, i) => {
        const h = Math.max(x.rev ? 2 : 0, H - B - y(x.rev));
        return (
          <g key={i}>
            <rect x={L + i * bw + bw * 0.18} y={H - B - h} width={bw * 0.64} height={h} rx={Math.min(4, bw * 0.2)} fill={x.rev ? "#00b6b5" : "#e3e6eb"}>
              <title>{`${x.d.toLocaleDateString("en-GB", { day: "numeric", month: "short" })}: ${aed(x.rev)} · ${x.n} order${x.n === 1 ? "" : "s"}`}</title>
            </rect>
            {i % every === 0 && (
              <text x={L + i * bw + bw / 2} y={H - 8} fontSize={fs} textAnchor="middle" fill="#5b6478">
                {x.d.toLocaleDateString("en-GB", { day: "numeric", month: "short" })}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}

export async function Dashboard(props: Props) {
  const { payload, user } = props;
  const sp = (await Promise.resolve(props.searchParams)) ?? {};
  const range = [7, 30, 90].includes(Number(sp.range)) ? Number(sp.range) : 30;
  const now = Date.now();
  const start = new Date(new Date(now - (range - 1) * DAY).toDateString()).getTime();
  const prevStart = start - range * DAY;

  const [ordersR, recentR, awaitingR, fulfilR, quotesR, custR, productsR, pagesR, faqsR, goalsR, prodEnR, prodArR] = await Promise.all([
    payload.find({ collection: "orders", where: { createdAt: { greater_than_equal: new Date(prevStart).toISOString() } }, limit: 5000, depth: 0, overrideAccess: true, pagination: false }),
    payload.find({ collection: "orders", sort: "-createdAt", limit: 7, depth: 0, overrideAccess: true }),
    payload.find({ collection: "orders", where: { and: [{ paymentStatus: { equals: "pending" } }, { fulfilment: { not_equals: "cancelled" } }] }, limit: 2000, depth: 0, overrideAccess: true, pagination: false }),
    payload.count({ collection: "orders", where: { fulfilment: { in: ["new", "confirmed", "packed"] } }, overrideAccess: true }),
    payload.find({ collection: "quotes", limit: 2000, depth: 0, overrideAccess: true, pagination: false }),
    payload.count({ collection: "customers", where: { createdAt: { greater_than_equal: new Date(start).toISOString() } }, overrideAccess: true }),
    payload.count({ collection: "products", overrideAccess: true }),
    payload.count({ collection: "pages", overrideAccess: true }).catch(() => ({ totalDocs: 0 })),
    payload.count({ collection: "faqs", overrideAccess: true }).catch(() => ({ totalDocs: 0 })),
    payload.count({ collection: "goals", overrideAccess: true }).catch(() => ({ totalDocs: 0 })),
    payload.find({ collection: "products", locale: "en", fallbackLocale: false, limit: 500, depth: 0, overrideAccess: true }).catch(() => ({ docs: [] })),
    payload.find({ collection: "products", locale: "ar", fallbackLocale: false, limit: 500, depth: 0, overrideAccess: true }).catch(() => ({ docs: [] })),
  ]);
  const arProdMap = new Map<string | number, Doc>((prodArR.docs as Doc[]).map((d) => [d.id, d]));
  const missingArProducts = (prodEnR.docs as Doc[]).filter((d) => missingArabicFields("products", d, arProdMap.get(d.id)).length > 0).length;

  const all = (ordersR.docs as Doc[]).filter((o) => o.fulfilment !== "cancelled");
  const cur = all.filter((o) => new Date(o.createdAt).getTime() >= start);
  const prev = all.filter((o) => new Date(o.createdAt).getTime() < start);
  const sum = (a: Doc[]) => a.reduce((s, o) => s + (Number(o.total) || 0), 0);
  const rev = sum(cur),
    prevRev = sum(prev);
  const aov = cur.length ? rev / cur.length : 0;
  const prevAov = prev.length ? prevRev / prev.length : 0;
  const awaiting = awaitingR.docs as Doc[];
  const quotes = quotesR.docs as Doc[];
  const openQ = quotes.filter((q) => ["new", "contacted", "quoted"].includes(q.status));
  const pipeline = openQ.reduce((s, q) => s + (Number(q.quotedValue) || 0), 0);

  const days = Array.from({ length: range }, (_, i) => ({ d: new Date(start + i * DAY), rev: 0, n: 0 }));
  for (const o of cur) {
    const i = Math.floor((new Date(new Date(o.createdAt).toDateString()).getTime() - start) / DAY);
    if (days[i]) {
      days[i].rev += Number(o.total) || 0;
      days[i].n += 1;
    }
  }
  const byProduct = new Map<string, { name: string; rev: number; qty: number }>();
  for (const o of cur)
    for (const it of (o.items ?? []) as Doc[]) {
      const k = it.name;
      const e = byProduct.get(k) ?? { name: k, rev: 0, qty: 0 };
      e.rev += (Number(it.price) || 0) * (Number(it.qty) || 0);
      e.qty += Number(it.qty) || 0;
      byProduct.set(k, e);
    }
  const top = [...byProduct.values()].sort((a, b) => b.rev - a.rev).slice(0, 5);
  const topMax = top[0]?.rev || 1;

  const c1 = change(rev, prevRev),
    c2 = change(cur.length, prev.length),
    c3 = change(aov, prevAov);
  const first = (user?.name ?? "").split(" ")[0];
  const qCounts = QSTATUS.map(([k, l]) => ({ k, l, n: quotes.filter((q) => (q.status ?? "new") === k).length }));
  const qMax = Math.max(...qCounts.map((q) => q.n), 1);

  return (
    <div className="zf zf-page">
      <div className="zf-head">
        <div>
          <h1>
            {greeting()}
            {first ? `, ${first}` : ""}. <em>Here’s the store.</em>
          </h1>
          <p className="zf-sub">
            Last {range} days · {new Date(start).toLocaleDateString("en-GB", { day: "numeric", month: "short" })} to today
          </p>
        </div>
        <nav className="zf-seg" aria-label="Period">
          {[7, 30, 90].map((r) => (
            <a key={r} href={`/admin?range=${r}`} className={r === range ? "on" : ""}>
              {r} days
            </a>
          ))}
        </nav>
      </div>

      {(productsR.totalDocs === 0 || pagesR.totalDocs === 0 || faqsR.totalDocs === 0 || goalsR.totalDocs === 0) && (
        <div style={{ marginBottom: 14 }}>
          <ImportButton />
        </div>
      )}

      <div className="zf-grid zf-kpis">
        <div className="zf-card zf-kpi">
          <div className="l">Revenue</div>
          <div className="v">{aed(rev)}</div>
          <div className={`d ${c1.c}`}>{c1.t}</div>
        </div>
        <div className="zf-card zf-kpi">
          <div className="l">Orders</div>
          <div className="v">{cur.length}</div>
          <div className={`d ${c2.c}`}>{c2.t}</div>
        </div>
        <div className="zf-card zf-kpi">
          <div className="l">Average order</div>
          <div className="v">{aed(aov)}</div>
          <div className={`d ${c3.c}`}>{c3.t}</div>
        </div>
        <Link href="/admin/orders-board" className={`zf-card zf-kpi ${fulfilR.totalDocs ? "alert" : ""}`}>
          <div className="l">To fulfil</div>
          <div className="v">{fulfilR.totalDocs}</div>
          <div className="d">New, confirmed or packed →</div>
        </Link>
        <Link href="/admin/collections/orders?where[paymentStatus][equals]=pending" className={`zf-card zf-kpi ${awaiting.length ? "alert" : ""}`}>
          <div className="l">Awaiting payment</div>
          <div className="v">{awaiting.length}</div>
          <div className="d">{aed(sum(awaiting))} outstanding →</div>
        </Link>
        <Link href="/admin/quotes-board" className="zf-card zf-kpi">
          <div className="l">Open quotes</div>
          <div className="v">{openQ.length}</div>
          <div className="d">{pipeline ? `${aed(pipeline)} quoted →` : "Business requests →"}</div>
        </Link>
        <Link href="/admin/translations" className={`zf-card zf-kpi ${missingArProducts ? "alert" : ""}`}>
          <div className="l">Missing Arabic</div>
          <div className="v">{missingArProducts}</div>
          <div className="d">Products needing AR copy →</div>
        </Link>
      </div>

      <div className="zf-grid zf-two">
        <section className="zf-card zf-chart">
          <div className="zf-row-head">
            <h2>Revenue per day</h2>
            <span className="zf-muted">
              {cur.length} orders · {custR.totalDocs} new customer accounts
            </span>
          </div>
          {cur.length ? (
            <>
              <RevenueChart days={days} className="zf-chart-d" />
              <RevenueChart days={days} W={340} H={220} fs={12} className="zf-chart-m" />
            </>
          ) : (
            <p className="zf-empty">No orders in this period yet.</p>
          )}
        </section>
        <section className="zf-card">
          <div className="zf-row-head">
            <h2>Quick actions</h2>
          </div>
          <div className="zf-actions">
            <Link className="zf-action" href="/admin/orders-board">
              Order board<span>Move orders along</span>
            </Link>
            <Link className="zf-action" href="/admin/quotes-board">
              Quote board<span>Follow up requests</span>
            </Link>
            <Link className="zf-action" href="/admin/collections/products/create">
              Add a product<span>{productsR.totalDocs} in the store</span>
            </Link>
            <Link className="zf-action" href="/admin/globals/homepage">
              Edit homepage<span>Banner and sections</span>
            </Link>
            <Link className="zf-action" href="/admin/collections/discounts/create">
              New discount code<span>Percent or fixed</span>
            </Link>
            <a className="zf-action" href="/" target="_blank" rel="noopener noreferrer">
              View website<span>Opens in a new tab</span>
            </a>
          </div>
        </section>
      </div>

      <div className="zf-grid zf-three">
        <section className="zf-card">
          <div className="zf-row-head">
            <h2>Latest orders</h2>
            <Link href="/admin/collections/orders">All orders</Link>
          </div>
          {recentR.docs.length ? (
            <ul className="zf-list">
              {(recentR.docs as Doc[]).map((o) => (
                <li key={o.id}>
                  <Link href={`/admin/collections/orders/${o.id}`}>
                    <div style={{ fontWeight: 600 }}>{o.name}</div>
                    <div className="zf-muted">
                      {o.orderNumber} · {new Date(o.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}
                    </div>
                  </Link>
                  <div style={{ textAlign: "right" }}>
                    <div className="zf-num">{aed(Number(o.total) || 0)}</div>
                    <span className={`zf-pill ${o.fulfilment}`}>{STATUS[o.fulfilment] ?? o.fulfilment}</span>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="zf-empty">Orders from the website will appear here.</p>
          )}
        </section>
        <section className="zf-card">
          <div className="zf-row-head">
            <h2>Top products</h2>
            <span className="zf-muted">by revenue</span>
          </div>
          {top.length ? (
            <ul className="zf-list">
              {top.map((p) => (
                <li key={p.name} style={{ display: "block" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
                    <span>{p.name}</span>
                    <span className="zf-num">{aed(p.rev)}</span>
                  </div>
                  <div className="zf-bar">
                    <i style={{ width: `${(p.rev / topMax) * 100}%` }} />
                  </div>
                  <div className="zf-muted" style={{ marginTop: 4 }}>
                    {p.qty} sold
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="zf-empty">Best sellers will appear once orders come in.</p>
          )}
        </section>
        <section className="zf-card">
          <div className="zf-row-head">
            <h2>Business quotes</h2>
            <Link href="/admin/quotes-board">Quote board</Link>
          </div>
          <div className="zf-funnel">
            {qCounts.map((q) => (
              <div key={q.k}>
                <span>{q.l}</span>
                <span className="zf-bar" style={{ marginTop: 0 }}>
                  <i style={{ width: `${(q.n / qMax) * 100}%`, background: q.k === "lost" ? "#e3a19b" : q.k === "won" ? "#0f9d74" : undefined }} />
                </span>
                <span className="zf-num" style={{ textAlign: "right" }}>
                  {q.n}
                </span>
              </div>
            ))}
          </div>
          {pipeline > 0 && (
            <p className="zf-muted" style={{ marginTop: 14 }}>
              {aed(pipeline)} in open quotations
            </p>
          )}
        </section>
      </div>
    </div>
  );
}
