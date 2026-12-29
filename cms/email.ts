import type { EmailAdapter, SendEmailOptions } from "payload";
import { resolveMailFrom, sendResendEmail } from "../lib/email-config";

/**
 * Lightweight Resend HTTP email adapter for Payload auth emails
 * (password resets, email verification, and system notifications).
 * Uses RESEND_API_KEY and MAIL_FROM (or QUOTE_FROM_EMAIL) from environment variables.
 * Never hardcodes a sender address.
 */
export const resendEmailAdapter = (): EmailAdapter => {
  const fromName = "Zabeel Feed";

  return () => ({
    name: "resend-http",
    defaultFromAddress: resolveMailFrom(),
    defaultFromName: fromName,
    sendEmail: async (message: SendEmailOptions) => {
      const fromOverride = typeof message.from === "string" ? message.from : message.from?.address;
      const toList = (Array.isArray(message.to) ? message.to : [message.to])
        .filter(Boolean)
        .map((t) => (typeof t === "string" ? t : String((t as { address?: string }).address ?? "")))
        .filter(Boolean);

      const res = await sendResendEmail({
        to: toList,
        subject: message.subject || "Message from Zabeel Feed",
        html: typeof message.html === "string" ? message.html : undefined,
        text: typeof message.text === "string" ? message.text : undefined,
        fromOverride,
        fromName,
      });

      if (!res.sent) return { skipped: true, reason: res.reason };
      return { id: res.id };
    },
  });
};
