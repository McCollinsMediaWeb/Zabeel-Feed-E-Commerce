import { NextResponse } from "next/server";
import { sql } from "@payloadcms/db-postgres";
import { hasDb, payloadClient, getSite } from "@/lib/store";
import { orderNumber, priceLines, totals, type IncomingLine, type PricedLine } from "@/lib/orders";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { clip, isBodyTooLarge, isValidEmail } from "@/lib/validate";
import { createPayment } from "@/cms/ngenius";

type Body = {
  lines: IncomingLine[];
  customer: { name: string; email: string; phone: string; company?: string; emirate?: string; area?: string; address?: string; notes?: string };
  payment: "card" | "cod" | "transfer";
  discountCode?: string;
  idempotencyKey?: string;
};

// Per-instance guard against rapid duplicate submissions (paired with DB check below).
const recentKeys = new Map<string, { ref: string; at: number }>();

type Decremented = { kind: "product"; id: number; qty: number } | { kind: "variation"; parentId: number; label: string; qty: number };

async function reserveStockAtomic(payload: Awaited<ReturnType<typeof payloadClient>>, lines: PricedLine[]): Promise<Decremented[]> {
  const drizzle = (payload.db as unknown as { drizzle: { execute: (q: unknown) => Promise<{ rows?: { id: unknown; stock_qty: number | string | null }[] }> } }).drizzle;
  const reserved: Decremented[] = [];

  try {
    for (const l of lines) {
      if (!l.productId) continue;
      const pid = Number(l.productId);
      if (l.pack) {
        // Atomic conditional update: only succeeds if stock_qty is NULL (untracked) or >= l.qty
        const res = await drizzle.execute(sql`
          UPDATE "products_variations"
          SET "stock_qty" = CASE WHEN "stock_qty" IS NULL THEN NULL ELSE "stock_qty" - ${l.qty} END
          WHERE "_parent_id" = ${pid} AND "label" = ${l.pack}
            AND ("stock_qty" IS NULL OR "stock_qty" >= ${l.qty})
          RETURNING "id", "stock_qty"
        `);
        const row = res.rows?.[0];
        if (!row) {
          throw new Error(`${l.name} (${l.pack}) does not have enough stock remaining.`);
        }
        if (row.stock_qty !== null) reserved.push({ kind: "variation", parentId: pid, label: l.pack, qty: l.qty });
      } else {
        const res = await drizzle.execute(sql`
          UPDATE "products"
          SET "stock_qty" = CASE WHEN "stock_qty" IS NULL THEN NULL ELSE "stock_qty" - ${l.qty} END
          WHERE "id" = ${pid}
            AND ("stock_qty" IS NULL OR "stock_qty" >= ${l.qty})
          RETURNING "id", "stock_qty"
        `);
        const row = res.rows?.[0];
        if (!row) {
          throw new Error(`${l.name} does not have enough stock remaining.`);
        }
        if (row.stock_qty !== null) reserved.push({ kind: "product", id: pid, qty: l.qty });
      }
    }
    return reserved;
  } catch (err) {
    // Roll back any stock already reserved in this request
    await releaseStock(payload, reserved).catch(() => {});
    throw err;
  }
}

async function releaseStock(payload: Awaited<ReturnType<typeof payloadClient>>, reserved: Decremented[]) {
  const drizzle = (payload.db as unknown as { drizzle: { execute: (q: unknown) => Promise<unknown> } }).drizzle;
  for (const r of reserved) {
    if (r.kind === "variation") {
      await drizzle.execute(sql`
        UPDATE "products_variations"
        SET "stock_qty" = "stock_qty" + ${r.qty}
        WHERE "_parent_id" = ${r.parentId} AND "label" = ${r.label} AND "stock_qty" IS NOT NULL
      `);
    } else {
      await drizzle.execute(sql`
        UPDATE "products"
        SET "stock_qty" = "stock_qty" + ${r.qty}
        WHERE "id" = ${r.id} AND "stock_qty" IS NOT NULL
      `);
    }
  }
}

function isUniqueViolation(err: unknown): boolean {
  const msg = String((err as { message?: string })?.message ?? "") + JSON.stringify((err as { data?: unknown })?.data ?? "");
  return /unique|duplicate|orderNumber|order_number/i.test(msg);
}

export async function POST(req: Request) {
  if (!rateLimit(`checkout:${clientIp(req)}`, 10, 60_000)) {
    return NextResponse.json({ error: "Too many requests. Please wait a minute and try again." }, { status: 429 });
  }
  if (isBodyTooLarge(req, 32 * 1024)) {
    return NextResponse.json({ error: "Request is too large." }, { status: 413 });
  }
  if (!hasDb()) {
    return NextResponse.json({ error: "Ordering is temporarily unavailable. Please try again shortly." }, { status: 503 });
  }

  let b: Body;
  try {
    b = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const raw = b.customer ?? ({} as Body["customer"]);
  const name = clip(raw.name, 120);
  const email = clip(raw.email, 254).toLowerCase();
  const phone = clip(raw.phone, 40);
  const company = clip(raw.company, 160) || undefined;
  const emirate = clip(raw.emirate, 80) || undefined;
  const area = clip(raw.area, 120) || undefined;
  const address = clip(raw.address, 400) || undefined;
  const notes = clip(raw.notes, 1500) || undefined;
  const discountCode = clip(b.discountCode, 64) || undefined;

  if (!name || !email || !phone || !Array.isArray(b.lines) || !b.lines.length || b.lines.length > 50) {
    return NextResponse.json({ error: "Please fill in your details and cart items." }, { status: 400 });
  }
  if (!isValidEmail(email)) {
    return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
  }

  const site = await getSite();
  if (!site.checkout) return NextResponse.json({ error: "Online ordering is paused. Please contact our team." }, { status: 403 });
  const allowed: Record<string, boolean> = { card: site.payments.card, cod: site.payments.cod, transfer: site.payments.transfer };
  if (!Object.hasOwn(allowed, b.payment) || !allowed[b.payment]) {
    return NextResponse.json({ error: "That payment method is not available." }, { status: 400 });
  }

  let lines: PricedLine[], t: Awaited<ReturnType<typeof totals>>;
  try {
    lines = await priceLines(b.lines);
    t = await totals(lines, discountCode);
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 400 });
  }

  const payload = await payloadClient();
  const idemKey = clip(req.headers.get("x-idempotency-key") || b.idempotencyKey, 100);
  if (idemKey) {
    const prev = recentKeys.get(idemKey);
    if (prev && Date.now() - prev.at < 5 * 60_000) {
      return NextResponse.json({ ref: prev.ref, stored: true, duplicate: true, ...t });
    }
  }
  // Cross-instance duplicate check: same email + exact total + payment method within the last 60 seconds.
  const minuteAgo = new Date(Date.now() - 60_000).toISOString();
  const dup = await payload.find({
    collection: "orders",
    where: {
      and: [
        { email: { equals: email } },
        { total: { equals: t.total } },
        { paymentMethod: { equals: b.payment } },
        { createdAt: { greater_than_equal: minuteAgo } },
      ],
    },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  });
  if (dup.docs[0]) {
    const existingRef = String((dup.docs[0] as { orderNumber?: string }).orderNumber ?? "");
    if (existingRef) {
      if (idemKey) recentKeys.set(idemKey, { ref: existingRef, at: Date.now() });
      return NextResponse.json({ ref: existingRef, stored: true, duplicate: true, ...t });
    }
  }

  let customerId: number | string | undefined;
  try {
    const { user } = await payload.auth({ headers: req.headers });
    if (user?.collection === "customers") customerId = user.id;
  } catch {}

  // Atomic stock check & decrement before creating the order (rolled back if order creation fails).
  let reserved: Decremented[];
  try {
    reserved = await reserveStockAtomic(payload, lines);
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 409 });
  }

  let ref = orderNumber();
  let order: { id: number | string } | undefined;
  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      order = await payload.create({
        collection: "orders",
        overrideAccess: true,
        data: {
          orderNumber: ref,
          paymentStatus: "pending",
          fulfilment: "new",
          items: lines.map((l) => ({ name: l.name, pack: l.pack, qty: l.qty, price: l.price, slug: l.slug, product: l.productId as number | undefined })),
          subtotal: t.subtotal,
          discount: t.discount,
          discountCode: t.discountCode,
          delivery: t.delivery,
          total: t.total,
          currency: "AED",
          customer: customerId as number | undefined,
          name,
          email,
          phone,
          company,
          address: { emirate, area, line: address },
          notes,
          paymentMethod: b.payment,
          log: [{ at: new Date().toISOString(), text: "Order placed on the website" }],
        },
      });
      break;
    } catch (e) {
      if (isUniqueViolation(e) && attempt < 4) {
        ref = orderNumber();
        continue;
      }
      await releaseStock(payload, reserved).catch(() => {});
      payload.logger.error(`Order creation failed: ${(e as Error).message}`);
      return NextResponse.json({ error: "Could not save your order. Please try again." }, { status: 500 });
    }
  }
  if (!order) {
    await releaseStock(payload, reserved).catch(() => {});
    return NextResponse.json({ error: "Could not generate a unique order number. Please try again." }, { status: 500 });
  }

  if (idemKey) {
    recentKeys.set(idemKey, { ref, at: Date.now() });
    if (recentKeys.size > 2000) {
      const cutoff = Date.now() - 5 * 60_000;
      for (const [k, v] of recentKeys) if (v.at < cutoff) recentKeys.delete(k);
    }
  }

  if (reserved.length) {
    try {
      const { revalidateTag } = await import("next/cache");
      revalidateTag("catalog");
    } catch {}
  }

  if (b.payment === "card" && site.payments.card) {
    try {
      const cfg = (await payload.findGlobal({ slug: "integrations", overrideAccess: true })) as { card?: { mode?: "sandbox" | "live"; outletRef?: string } };
      const origin = process.env.NEXT_PUBLIC_SITE_URL || new URL(req.url).origin;
      const pay = await createPayment({
        mode: cfg.card?.mode ?? "sandbox",
        outletRef: cfg.card?.outletRef ?? "",
        amountAED: t.total,
        orderNumber: ref,
        email,
        redirectUrl: `${origin}/api/payments/ngenius/return?order=${encodeURIComponent(ref)}`,
      });
      await payload.update({
        collection: "orders",
        id: order.id,
        overrideAccess: true,
        context: { skipIntegrations: true },
        data: { gatewayRef: pay.reference, paymentLink: pay.url },
      });
      return NextResponse.json({ ref, stored: true, redirect: pay.url });
    } catch (e) {
      payload.logger.error(`Card payment could not start for ${ref}: ${(e as Error).message}`);
      return NextResponse.json({ ref, stored: true, paymentError: "Card payment could not start. Our team will send you a payment link." });
    }
  }

  return NextResponse.json({ ref, stored: true, ...t });
}
