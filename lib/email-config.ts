/**
 * Shared Resend email configuration and delivery helpers.
 * - Never hardcodes sender or recipient email addresses in application code.
 * - Sender env vars: MAIL_FROM (preferred) or QUOTE_FROM_EMAIL (if retained).
 * - Recipient fallback chain: integrations.salesEmail -> QUOTE_TO_EMAIL -> settings.email.
 */

export function resolveMailFrom(): string {
  return (process.env.MAIL_FROM || process.env.QUOTE_FROM_EMAIL || "").trim();
}

export function formatFromHeader(from: string, name = "Zabeel Feed"): string {
  const clean = from.trim();
  return clean.includes("<") ? clean : `${name} <${clean}>`;
}

export function parseEmailList(raw?: string | null): string[] {
  if (!raw) return [];
  return raw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

/**
 * Resolves admin notification recipients using the required fallback order:
 *   1. integrations.salesEmail (Admin → Integrations → Notifications)
 *   2. process.env.QUOTE_TO_EMAIL
 *   3. settings.email (Admin → Site settings → Contact)
 */
export function resolveAdminRecipients(salesEmail?: string | null, settingsEmail?: string | null): string[] {
  const primary = parseEmailList(salesEmail);
  if (primary.length) return primary;

  const envTo = parseEmailList(process.env.QUOTE_TO_EMAIL);
  if (envTo.length) return envTo;

  return parseEmailList(settingsEmail);
}

export type ResendMessage = {
  to: string[];
  subject: string;
  text?: string;
  html?: string;
  replyTo?: string;
  fromOverride?: string;
  fromName?: string;
};

export type ResendResult = { sent: true; id?: string } | { sent: false; skipped: true; reason: string };

/**
 * Sends an email via the Resend HTTP API.
 * Logs explicit warnings when configuration is missing and throws with Resend's
 * response body on non-2xx responses so callers can log/surface failures accurately.
 */
export async function sendResendEmail(msg: ResendMessage): Promise<ResendResult> {
  const apiKey = (process.env.RESEND_API_KEY || "").trim();
  const from = (msg.fromOverride || resolveMailFrom()).trim();
  const to = msg.to.map((s) => s.trim()).filter(Boolean);

  if (!apiKey) {
    const reason = "RESEND_API_KEY is not configured";
    console.warn(`[email] Skipped "${msg.subject}": ${reason}.`);
    return { sent: false, skipped: true, reason };
  }
  if (!from) {
    const reason = "MAIL_FROM (or QUOTE_FROM_EMAIL) is not configured";
    console.warn(`[email] Skipped "${msg.subject}": ${reason}.`);
    return { sent: false, skipped: true, reason };
  }
  if (!to.length) {
    const reason = "No recipient email configured (checked integrations.salesEmail, QUOTE_TO_EMAIL, settings.email)";
    console.warn(`[email] Skipped "${msg.subject}": ${reason}.`);
    return { sent: false, skipped: true, reason };
  }

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: formatFromHeader(from, msg.fromName),
      to,
      subject: msg.subject,
      ...(msg.replyTo ? { reply_to: msg.replyTo } : {}),
      ...(msg.html ? { html: msg.html } : {}),
      ...(msg.text ? { text: msg.text } : {}),
    }),
  });

  if (!res.ok) {
    const errBody = await res.text().catch(() => "");
    throw new Error(`Resend email failed (${res.status}): ${errBody.slice(0, 300)}`);
  }

  const data = (await res.json().catch(() => ({}))) as { id?: string };
  return { sent: true, id: data.id };
}
