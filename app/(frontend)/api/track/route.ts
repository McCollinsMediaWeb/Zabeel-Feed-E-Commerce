import { NextResponse } from "next/server";
import { hasDb, payloadClient } from "@/lib/store";
import { clientIp, rateLimit } from "@/lib/rate-limit";

/** Order status lookup by order number + email (both must match). */
export async function POST(req: Request) {
  if (!rateLimit(`track:${clientIp(req)}`, 20, 60_000)) {
    return NextResponse.json({ error: "Too many lookups. Please wait a minute and try again." }, { status: 429 });
  }
  const { ref, email } = (await req.json().catch(() => ({}))) as { ref?: string; email?: string };
  if (!ref || !email) return NextResponse.json({ error: "Enter your order number and email." }, { status: 400 });
  if (!hasDb()) return NextResponse.json({ found: false, offline: true });
  const payload = await payloadClient();
  const r = await payload.find({
    collection: "orders",
    where: { and: [{ orderNumber: { equals: ref.trim().toUpperCase() } }, { email: { equals: email.trim().toLowerCase() } }] },
    limit: 1,
    overrideAccess: true,
  });
  const o = r.docs[0] as Record<string, unknown> | undefined;
  if (!o) return NextResponse.json({ found: false });
  return NextResponse.json({
    found: true,
    orderNumber: o.orderNumber,
    status: o.fulfilment,
    payment: o.paymentStatus,
    total: o.total,
    placed: o.createdAt,
    courier: o.courier ?? null,
    trackingNumber: o.trackingNumber ?? null,
    trackingUrl: o.trackingUrl ?? null,
  });
}
