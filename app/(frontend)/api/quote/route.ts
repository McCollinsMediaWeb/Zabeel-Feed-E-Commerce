import { NextResponse } from "next/server";
import { hasDb, payloadClient } from "@/lib/store";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { clip, isBodyTooLarge, isValidEmail } from "@/lib/validate";
import { resolveAdminRecipients, sendResendEmail } from "@/lib/email-config";

/**
 * Business quotation requests.
 * Single email code path:
 * - When saved to Admin → Quote requests, `cms/integrations.ts` (`onQuoteChange`) handles
 *   sending email/webhook/CRM notifications (never duplicated here).
 * - Only if DB is unavailable or save fails does this route fall back to QUOTE_WEBHOOK_URL / RESEND_API_KEY.
 */
export async function POST(req: Request) {
  if (!rateLimit(`quote:${clientIp(req)}`, 8, 60_000)) {
    return NextResponse.json({ ok: false, error: "Too many requests. Please wait a minute and try again." }, { status: 429 });
  }
  if (isBodyTooLarge(req, 24 * 1024)) {
    return NextResponse.json({ ok: false, error: "Request is too large." }, { status: 413 });
  }
  let data: Record<string, unknown>;
  try {
    data = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request" }, { status: 400 });
  }
  if (String(data.website ?? "").trim() !== "") {
    // honeypot field filled → likely a bot; pretend success
    return NextResponse.json({ ok: true, delivered: true });
  }

  const company = clip(data.company, 160);
  const name = clip(data.name, 120);
  const email = clip(data.email, 254).toLowerCase();
  const phone = clip(data.phone, 40);
  const type = clip(data.type, 120) || undefined;
  const location = clip(data.location, 120) || undefined;
  const products = clip(data.products, 1000) || undefined;
  const quantity = clip(data.quantity, 200) || undefined;
  const frequency = clip(data.frequency, 80) || undefined;
  const message = clip(data.message, 4000) || undefined;
  const categories = Array.isArray(data.categories)
    ? data.categories.slice(0, 20).map((c) => clip(c, 80)).filter(Boolean)
    : undefined;

  if (!company || !name || !email || !phone) {
    return NextResponse.json({ ok: false, error: "Please fill in company, name, email and phone." }, { status: 400 });
  }
  if (!isValidEmail(email)) {
    return NextResponse.json({ ok: false, error: "Please enter a valid email address." }, { status: 400 });
  }

  const ref = "ZFQ-" + Date.now().toString(36).toUpperCase().slice(-6);
  let savedToDb = false;

  if (hasDb()) {
    try {
      const payload = await payloadClient();
      await payload.create({
        collection: "quotes",
        overrideAccess: true,
        data: { ref, company, name, email, phone, type, location, categories, products, quantity, frequency, message },
      });
      savedToDb = true;
    } catch (e) {
      console.error("quote save failed", e);
    }
  }

  // Notifications for saved quotes are sent exclusively by `onQuoteChange` in cms/integrations.ts.
  if (savedToDb) {
    return NextResponse.json({ ok: true, delivered: true, ref });
  }

  // Fallback delivery only when DB save did not happen.
  const record = { ref, receivedAt: new Date().toISOString(), company, name, email, phone, type, location, categories, products, quantity, frequency, message };
  let delivered = false;
  const hook = process.env.QUOTE_WEBHOOK_URL;
  if (hook) {
    try {
      const r = await fetch(hook, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(record) });
      if (r.ok) delivered = true;
      else console.error(`[quote] Webhook returned ${r.status}`);
    } catch (e) {
      console.error("[quote] Webhook request failed:", (e as Error).message);
    }
  }
  const recipients = resolveAdminRecipients();
  if (recipients.length) {
    const lines = Object.entries(record)
      .filter(([, v]) => v != null && v !== "")
      .map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(", ") : v}`)
      .join("\n");
    try {
      const res = await sendResendEmail({
        to: recipients,
        replyTo: email,
        subject: `Quote request ${ref} — ${company}`,
        text: lines,
      });
      if (res.sent) delivered = true;
    } catch (e) {
      console.error("[quote]", (e as Error).message);
    }
  } else {
    console.warn("[quote] Fallback email skipped: QUOTE_TO_EMAIL is not configured.");
  }

  return NextResponse.json({ ok: true, delivered, ref });
}
