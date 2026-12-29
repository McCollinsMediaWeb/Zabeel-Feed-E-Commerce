import { NextResponse } from "next/server";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { clip, isBodyTooLarge, isValidEmail } from "@/lib/validate";
import { hasDb, payloadClient } from "@/lib/store";
import { resolveAdminRecipients, resolveMailFrom, sendResendEmail } from "@/lib/email-config";

/**
 * General website enquiries from /contact.
 * Always delivers server-side via Resend (RESEND_API_KEY) and/or notifyWebhook from Admin → Integrations.
 * Returns a proper error status (never tells the browser to open mailto:).
 */
export async function POST(req: Request) {
  if (!rateLimit(`contact:${clientIp(req)}`, 8, 60_000)) {
    return NextResponse.json({ ok: false, error: "Too many requests. Please wait a minute and try again." }, { status: 429 });
  }
  if (isBodyTooLarge(req, 16 * 1024)) {
    return NextResponse.json({ ok: false, error: "Request is too large." }, { status: 413 });
  }
  let data: Record<string, unknown>;
  try {
    data = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request" }, { status: 400 });
  }
  if (String(data.website ?? "").trim() !== "") {
    return NextResponse.json({ ok: true, delivered: true });
  }
  const name = clip(data.name, 120);
  const email = clip(data.email, 254).toLowerCase();
  const phone = clip(data.phone, 40);
  const topic = clip(data.topic, 120);
  const message = clip(data.message, 4000);
  if (!name || !email || !message) {
    return NextResponse.json({ ok: false, error: "Please fill in your name, email and message." }, { status: 400 });
  }
  if (!isValidEmail(email)) {
    return NextResponse.json({ ok: false, error: "Please enter a valid email address." }, { status: 400 });
  }

  let salesEmail: string | undefined;
  let settingsEmail: string | undefined;
  let notifyWebhook = (process.env.QUOTE_WEBHOOK_URL || "").trim();
  if (hasDb()) {
    try {
      const payload = await payloadClient();
      const [cfg, settings] = (await Promise.all([
        payload.findGlobal({ slug: "integrations", overrideAccess: true }),
        payload.findGlobal({ slug: "settings", overrideAccess: true }),
      ])) as [{ salesEmail?: string; notifyWebhook?: string }, { email?: string }];
      salesEmail = cfg.salesEmail;
      settingsEmail = settings.email;
      if (cfg.notifyWebhook?.trim()) notifyWebhook = cfg.notifyWebhook.trim();
    } catch (e) {
      console.error("[contact] failed to load integrations/settings:", (e as Error).message);
    }
  }
  const recipients = resolveAdminRecipients(salesEmail, settingsEmail);

  const lines = [
    `Name: ${name}`,
    `Email: ${email}`,
    phone ? `Phone: ${phone}` : "",
    topic ? `Topic: ${topic}` : "",
    "",
    message,
  ].filter(Boolean);
  let delivered = false;
  let configured = false;
  let lastError = "";

  if (notifyWebhook) {
    configured = true;
    try {
      const r = await fetch(notifyWebhook, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ type: "contact", name, email, phone, topic, message, text: lines.join("\n") }),
      });
      if (r.ok) delivered = true;
      else lastError = `Webhook returned ${r.status}`;
    } catch (e) {
      lastError = (e as Error).message;
    }
  }

  const key = (process.env.RESEND_API_KEY || "").trim();
  const from = resolveMailFrom();
  if (key && from && recipients.length) {
    configured = true;
    try {
      const res = await sendResendEmail({
        to: recipients,
        replyTo: email,
        subject: `Website enquiry${topic ? ` — ${topic}` : ""} (${name})`,
        text: lines.join("\n"),
      });
      if (res.sent) delivered = true;
      else lastError = res.reason;
    } catch (e) {
      lastError = (e as Error).message;
      console.error("[contact]", lastError);
    }
  }

  if (!configured) {
    console.error("[contact] No email or webhook recipient configured (need RESEND_API_KEY + MAIL_FROM + integrations.salesEmail/QUOTE_TO_EMAIL/settings.email).");
    return NextResponse.json(
      { ok: false, delivered: false, error: "Enquiry delivery is not configured yet. Please try again later." },
      { status: 503 }
    );
  }
  if (!delivered) {
    console.error("[contact] Delivery failed:", lastError);
    return NextResponse.json(
      { ok: false, delivered: false, error: "We could not deliver your message right now. Please try again shortly." },
      { status: 502 }
    );
  }

  return NextResponse.json({ ok: true, delivered: true });
}
