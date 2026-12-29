import { randomBytes } from "crypto";
/* Shared order logic: prices are always re-checked on the server from the catalogue. */
import { getCatalog, getSite, hasDb, payloadClient } from "./store";

export type IncomingLine = { slug: string; variant?: string; qty: number };
export type PricedLine = { slug: string; name: string; pack?: string; qty: number; price: number; productId?: number | string };

export function orderNumber() {
  const d = new Date();
  const ymd = `${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  return `ZF-${ymd}-${randomBytes(4).toString("hex").toUpperCase()}`;
}

async function productIds(slugs: string[]) {
  if (!hasDb() || !slugs.length) return new Map<string, number>();
  const payload = await payloadClient();
  const r = await payload.find({ collection: "products", where: { slug: { in: slugs } }, limit: slugs.length, depth: 0, overrideAccess: true, select: { slug: true } });
  return new Map(r.docs.map((d) => [String((d as { slug: string }).slug), Number(d.id)]));
}

export async function priceLines(lines: IncomingLine[]) {
  const cat = await getCatalog();
  const out: PricedLine[] = [];
  for (const l of lines) {
    const p = cat.getProduct(l.slug);
    const qty = Math.max(1, Math.min(999, Math.floor(Number(l.qty) || 1)));
    if (!p || !p.purchasable) throw new Error(`${l.slug} is not available to order online`);
    const v = l.variant ? p.variations?.find((x) => x.label === l.variant) : undefined;
    if (l.variant && !v) throw new Error(`${p.name} ${l.variant} is not available`);
    const stock = v ? v.stockQty : p.stockQty;
    if (typeof stock === "number") {
      if (stock <= 0) throw new Error(`${p.name}${v ? ` (${v.label})` : ""} is currently out of stock`);
      if (qty > stock) throw new Error(`Only ${stock} of ${p.name}${v ? ` (${v.label})` : ""} left in stock`);
    }
    out.push({ slug: p.slug, name: p.name, pack: v?.label, qty, price: v ? v.price : p.price });
  }
  const ids = await productIds(out.map((l) => l.slug)).catch(() => new Map<string, number>());
  return out.map((l) => ({ ...l, productId: ids.get(l.slug) }));
}

export async function discountFor(code: string | undefined, subtotal: number) {
  if (!code || !hasDb()) return { amount: 0, code: undefined as string | undefined };
  const payload = await payloadClient();
  const r = await payload.find({ collection: "discounts", where: { code: { equals: code.trim().toUpperCase() }, active: { equals: true } }, limit: 1, overrideAccess: true });
  const d = r.docs[0] as unknown as { code: string; type: string; value: number; minSpend?: number; expires?: string } | undefined;
  if (!d) throw new Error("This code is not valid");
  if (d.expires && new Date(d.expires) < new Date()) throw new Error("This code has expired");
  if (d.minSpend && subtotal < d.minSpend) throw new Error(`This code needs an order of at least AED ${d.minSpend}`);
  const amount = d.type === "fixed" ? Math.min(d.value, subtotal) : Math.round(subtotal * d.value) / 100;
  return { amount: Math.round(amount * 100) / 100, code: d.code };
}

export async function totals(lines: PricedLine[], code?: string) {
  const site = await getSite();
  const subtotal = Math.round(lines.reduce((s, l) => s + l.qty * l.price, 0) * 100) / 100;
  const disc = await discountFor(code, subtotal);
  const after = subtotal - disc.amount;
  const delivery = site.payments.freeOver && after >= site.payments.freeOver ? 0 : site.payments.deliveryFee;
  return { subtotal, discount: disc.amount, discountCode: disc.code, delivery, total: Math.round((after + delivery) * 100) / 100 };
}
