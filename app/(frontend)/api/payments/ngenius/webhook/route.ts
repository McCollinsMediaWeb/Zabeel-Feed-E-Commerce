import { NextResponse } from "next/server";
import type { Where } from "payload";
import { timingSafeEqual } from "crypto";
import { payloadClient } from "@/lib/store";
import { paymentState } from "@/cms/ngenius";
import { clientIp, rateLimit } from "@/lib/rate-limit";

function secretMatches(req: Request, expected: string): boolean {
  const provided =
    req.headers.get("x-webhook-secret") ||
    req.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ||
    "";
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

/**
 * Server-to-server N-Genius webhook endpoint.
 * Never trusts the incoming event state directly — always re-queries N-Genius
 * `paymentState()` API for the order's stored `gatewayRef`.
 */
export async function POST(req: Request) {
  if (!rateLimit(`ngenius-wh:${clientIp(req)}`, 60, 60_000)) {
    return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });
  }
  if (!process.env.NGENIUS_API_KEY) {
    return NextResponse.json({ ok: false, disabled: true, reason: "Card payments are not configured" }, { status: 503 });
  }

  const webhookSecret = process.env.NGENIUS_WEBHOOK_SECRET;
  if (webhookSecret && !secretMatches(req, webhookSecret)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const orderObj = (body.order && typeof body.order === "object" ? body.order : body) as Record<string, unknown>;
  const gatewayRef = String(orderObj.reference ?? "").trim();
  const orderNumber = String(orderObj.merchantOrderReference ?? "").trim();
  if (!gatewayRef && !orderNumber) {
    return NextResponse.json({ error: "Missing order reference" }, { status: 400 });
  }

  const payload = await payloadClient();
  const where: Where = gatewayRef
    ? { gatewayRef: { equals: gatewayRef } }
    : { orderNumber: { equals: orderNumber } };
  const found = await payload.find({ collection: "orders", where, limit: 1, overrideAccess: true });
  const order = found.docs[0] as
    | { id: number | string; orderNumber: string; gatewayRef?: string; paymentStatus?: string; fulfilment?: string; log?: { at: string; text: string }[] }
    | undefined;

  if (!order) {
    return NextResponse.json({ ok: true, ignored: "order_not_found" });
  }
  const refToCheck = order.gatewayRef || gatewayRef;
  if (!refToCheck) {
    return NextResponse.json({ ok: true, ignored: "no_gateway_ref" });
  }

  const cfg = (await payload.findGlobal({ slug: "integrations", overrideAccess: true })) as {
    card?: { mode?: "sandbox" | "live"; outletRef?: string };
  };
  const state = await paymentState(cfg.card?.mode ?? "sandbox", cfg.card?.outletRef ?? "", refToCheck);

  if (state !== "pending" && state !== order.paymentStatus) {
    const log = [
      ...(Array.isArray(order.log) ? order.log : []),
      { at: new Date().toISOString(), text: `Payment ${state} (confirmed via N-Genius webhook)` },
    ];
    await payload.update({
      collection: "orders",
      id: order.id,
      overrideAccess: true,
      data: {
        paymentStatus: state,
        ...(state === "paid" && order.fulfilment === "new" ? { paidAt: new Date().toISOString(), fulfilment: "confirmed" } : {}),
        ...(state === "paid" && order.fulfilment !== "new" ? { paidAt: new Date().toISOString() } : {}),
        log,
      },
    });
  }

  return NextResponse.json({ ok: true, orderNumber: order.orderNumber, state });
}
