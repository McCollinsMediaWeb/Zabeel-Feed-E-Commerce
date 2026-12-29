import { NextResponse } from "next/server";
import { discountFor } from "@/lib/orders";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export async function POST(req: Request) {
  if (!rateLimit(`discount:${clientIp(req)}`, 15, 60_000)) {
    return NextResponse.json({ error: "Too many attempts. Please wait a minute." }, { status: 429 });
  }
  const { code, subtotal } = (await req.json().catch(() => ({}))) as { code?: string; subtotal?: number };
  try {
    const d = await discountFor(code, Number(subtotal) || 0);
    if (!d.code) return NextResponse.json({ error: "This code is not valid" }, { status: 400 });
    return NextResponse.json(d);
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 400 });
  }
}
