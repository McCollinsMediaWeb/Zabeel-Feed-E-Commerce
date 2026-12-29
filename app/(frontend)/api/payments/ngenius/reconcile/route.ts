import { NextResponse } from "next/server";
import { timingSafeEqual } from "crypto";
import { payloadClient } from "@/lib/store";
import { paymentState } from "@/cms/ngenius";

const THIRTY_MIN = 30 * 60 * 1000;
const TWENTY_FOUR_HOURS = 24 * 60 * 60 * 1000;

function authorized(req: Request): boolean {
  const cronSecret = process.env.CRON_SECRET;
  if (!cronSecret) return false;
  const provided = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ?? "";
  const a = Buffer.from(provided);
  const b = Buffer.from(cronSecret);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

/**
 * Reconciles stale pending card orders against N-Genius and cancels abandoned ones (>24h unpaid).
 * Secured by CRON_SECRET Bearer token (Vercel Cron sends this automatically when CRON_SECRET is set)
 * or an authenticated admin/manager session.
 */
async function runReconcile(req: Request) {
  let ok = authorized(req);
  const hasAuthCookie = /(?:^|;\s*)payload-token=/.test(req.headers.get("cookie") ?? "");
  if (!ok && !hasAuthCookie) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const payload = await payloadClient();
  if (!ok) {
    try {
      const { user } = await payload.auth({ headers: req.headers });
      const role = (user as { collection?: string; role?: string } | null);
      ok = !!role && role.collection === "users" && ["admin", "manager"].includes(role.role ?? "");
    } catch {}
  }
  if (!ok) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const now = Date.now();
  const olderThan = new Date(now - THIRTY_MIN).toISOString();
  const pending = await payload.find({
    collection: "orders",
    where: {
      and: [
        { paymentMethod: { equals: "card" } },
        { paymentStatus: { equals: "pending" } },
        { fulfilment: { not_equals: "cancelled" } },
        { createdAt: { less_than: olderThan } },
      ],
    },
    limit: 100,
    depth: 0,
    overrideAccess: true,
  });

  const cfg = (await payload.findGlobal({ slug: "integrations", overrideAccess: true })) as {
    card?: { mode?: "sandbox" | "live"; outletRef?: string };
  };
  const hasGatewayKey = !!process.env.NGENIUS_API_KEY && !!cfg.card?.outletRef;

  const summary = { checked: 0, paid: 0, failed: 0, expired: 0, stillPending: 0 };

  for (const raw of pending.docs) {
    const o = raw as {
      id: number | string;
      createdAt: string;
      gatewayRef?: string;
      fulfilment?: string;
      log?: { at: string; text: string }[];
    };
    summary.checked++;
    const ageMs = now - new Date(o.createdAt).getTime();

    let state: "paid" | "failed" | "pending" = "pending";
    if (hasGatewayKey && o.gatewayRef) {
      state = await paymentState(cfg.card?.mode ?? "sandbox", cfg.card!.outletRef!, o.gatewayRef).catch(() => "pending");
    }

    const baseLog = Array.isArray(o.log) ? o.log : [];
    if (state === "paid") {
      await payload.update({
        collection: "orders",
        id: o.id,
        overrideAccess: true,
        data: {
          paymentStatus: "paid",
          paidAt: new Date().toISOString(),
          ...(o.fulfilment === "new" ? { fulfilment: "confirmed" } : {}),
          log: [...baseLog, { at: new Date().toISOString(), text: "Payment paid (reconciled with N-Genius)" }],
        },
      });
      summary.paid++;
    } else if (state === "failed") {
      await payload.update({
        collection: "orders",
        id: o.id,
        overrideAccess: true,
        data: {
          paymentStatus: "failed",
          log: [...baseLog, { at: new Date().toISOString(), text: "Payment failed (reconciled with N-Genius)" }],
        },
      });
      summary.failed++;
    } else if (ageMs >= TWENTY_FOUR_HOURS) {
      await payload.update({
        collection: "orders",
        id: o.id,
        overrideAccess: true,
        data: {
          paymentStatus: "failed",
          fulfilment: "cancelled",
          log: [...baseLog, { at: new Date().toISOString(), text: "Order auto-cancelled after 24h awaiting card payment" }],
        },
      });
      summary.expired++;
    } else {
      summary.stillPending++;
    }
  }

  return NextResponse.json({ ok: true, ...summary });
}

export async function GET(req: Request) {
  return runReconcile(req);
}

export async function POST(req: Request) {
  return runReconcile(req);
}
