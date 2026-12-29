import { NextResponse } from "next/server";
import { payloadClient } from "@/lib/store";
import { paymentState } from "@/cms/ngenius";
import { clientIp, rateLimit } from "@/lib/rate-limit";

/** Network International sends the shopper back here after the payment page. */
export async function GET(req: Request) {
  if (!rateLimit(`ngenius-ret:${clientIp(req)}`, 30, 60_000)) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }
  const url = new URL(req.url);
  const ref = url.searchParams.get("order") ?? "";
  const back = (path: string) => NextResponse.redirect(new URL(path, process.env.NEXT_PUBLIC_SITE_URL || url.origin));
  if (!ref) return back("/checkout");
  const payload = await payloadClient();
  const r = await payload.find({ collection: "orders", where: { orderNumber: { equals: ref } }, limit: 1, overrideAccess: true });
  const order = r.docs[0] as { id: number; gatewayRef?: string; paymentStatus?: string } | undefined;
  if (!order?.gatewayRef) return back(`/checkout/success?ref=${encodeURIComponent(ref)}`);
  const cfg = (await payload.findGlobal({ slug: "integrations", overrideAccess: true })) as { card?: { mode?: "sandbox" | "live"; outletRef?: string } };
  const state = await paymentState(cfg.card?.mode ?? "sandbox", cfg.card?.outletRef ?? "", order.gatewayRef).catch(() => "pending");
  if (state !== order.paymentStatus && state !== "pending") {
    await payload.update({
      collection: "orders",
      id: order.id,
      overrideAccess: true,
      data: { paymentStatus: state, ...(state === "paid" ? { paidAt: new Date().toISOString(), fulfilment: "confirmed" } : {}) },
    });
  }
  if (state === "failed") return back(`/checkout/success?ref=${encodeURIComponent(ref)}&payment=failed`);
  return back(`/checkout/success?ref=${encodeURIComponent(ref)}&payment=${state}`);
}
