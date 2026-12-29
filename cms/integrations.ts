import type { CollectionAfterChangeHook, Payload } from "payload";
import { resolveAdminRecipients, sendResendEmail } from "../lib/email-config";

/**
 * Connection points to outside systems. Each one is switched on in Admin → Integrations.
 * Secrets live in Vercel environment variables:
 *   HUBSPOT_TOKEN, ZOHO_ACCESS_TOKEN, ARAMEX_* , QUIQUP_API_KEY, RESEND_API_KEY
 * Failures never block the order: they are written to the order history and logged.
 */

type Cfg = {
  logistics?: { provider?: string; webhookUrl?: string; sendWhen?: string };
  crm?: { provider?: string; webhookUrl?: string; syncCustomers?: boolean; syncOrders?: boolean; syncQuotes?: boolean };
  salesEmail?: string;
  notifyWebhook?: string;
  transferDetails?: string;
  settingsEmail?: string;
};

async function cfg(payload: Payload): Promise<Cfg> {
  try {
    const [integrations, settings] = (await Promise.all([
      payload.findGlobal({ slug: "integrations", overrideAccess: true }),
      payload.findGlobal({ slug: "settings", overrideAccess: true }).catch(() => ({})),
    ])) as [Cfg, { email?: string }];
    return { ...integrations, settingsEmail: settings?.email };
  } catch (e) {
    payload.logger.warn(`[integrations] failed to load globals: ${(e as Error).message}`);
    return {};
  }
}

async function post(url: string, body: unknown, headers: Record<string, string> = {}) {
  const r = await fetch(url, { method: "POST", headers: { "content-type": "application/json", ...headers }, body: JSON.stringify(body) });
  if (!r.ok) throw new Error(`${new URL(url).host} replied ${r.status}`);
  return r;
}

/* ------------------------------- CRM ------------------------------- */
type Person = { email: string; name?: string; phone?: string; company?: string; kind: "customer" | "order" | "quote"; data: unknown };

async function toCrm(c: Cfg, p: Person) {
  const crm = c.crm;
  if (!crm || !crm.provider || crm.provider === "none") return "off";
  const want = { customer: crm.syncCustomers, order: crm.syncOrders, quote: crm.syncQuotes }[p.kind];
  if (want === false) return "off";
  const [first, ...rest] = (p.name ?? "").split(" ");
  if (crm.provider === "webhook" && crm.webhookUrl) {
    await post(crm.webhookUrl, { type: p.kind, ...(p.data as object) });
    return "sent";
  }
  if (crm.provider === "hubspot" && process.env.HUBSPOT_TOKEN) {
    // Create or update the contact by email.
    const props = { email: p.email, firstname: first, lastname: rest.join(" "), phone: p.phone, company: p.company };
    const auth = { Authorization: `Bearer ${process.env.HUBSPOT_TOKEN}` };
    const r = await fetch("https://api.hubapi.com/crm/v3/objects/contacts", {
      method: "POST",
      headers: { "content-type": "application/json", ...auth },
      body: JSON.stringify({ properties: props }),
    });
    if (r.status === 409) {
      await fetch(`https://api.hubapi.com/crm/v3/objects/contacts/${encodeURIComponent(p.email)}?idProperty=email`, {
        method: "PATCH",
        headers: { "content-type": "application/json", ...auth },
        body: JSON.stringify({ properties: props }),
      });
    } else if (!r.ok) throw new Error(`HubSpot replied ${r.status}`);
    return "sent";
  }
  if (crm.provider === "zoho" && process.env.ZOHO_ACCESS_TOKEN) {
    const dc = process.env.ZOHO_API_DOMAIN || "https://www.zohoapis.com";
    await post(
      `${dc}/crm/v2/Contacts/upsert`,
      { data: [{ Email: p.email, First_Name: first, Last_Name: rest.join(" ") || first || "Customer", Phone: p.phone, Account_Name: p.company }], duplicate_check_fields: ["Email"] },
      { Authorization: `Zoho-oauthtoken ${process.env.ZOHO_ACCESS_TOKEN}` }
    );
    return "sent";
  }
  return "not configured";
}

/* --------------------------- notifications --------------------------- */
async function sendEmail(to: string[], subject: string, text: string, replyTo?: string): Promise<void> {
  const res = await sendResendEmail({ to, subject, text, replyTo });
  if (!res.sent) {
    throw new Error(`Skipped: ${res.reason}`);
  }
}

function formatOrderItems(items: unknown): string[] {
  return ((items as { name: string; pack?: string; qty: number; price?: number }[]) ?? []).map(
    (i) => `${i.qty} × ${i.name}${i.pack ? ` (${i.pack})` : ""}${i.price != null ? ` — AED ${i.price}` : ""}`
  );
}

/**
 * Sends admin notifications via webhook and/or email.
 * Recipient fallback chain: integrations.salesEmail -> QUOTE_TO_EMAIL -> settings.email.
 * Never swallows failures: logs every rejection and returns error messages for audit logs.
 */
async function notify(c: Cfg, subject: string, lines: string[], data: unknown, payload?: Payload, replyTo?: string): Promise<string[]> {
  const jobs: { label: string; run: Promise<unknown> }[] = [];
  if (c.notifyWebhook) {
    jobs.push({
      label: "Admin webhook",
      run: post(c.notifyWebhook, { text: `${subject}\n${lines.join("\n")}`, data }),
    });
  }
  const recipients = resolveAdminRecipients(c.salesEmail, c.settingsEmail);
  if (recipients.length) {
    jobs.push({
      label: "Admin email",
      run: sendEmail(recipients, subject, lines.join("\n"), replyTo),
    });
  } else {
    const msg = "Admin email skipped: no recipient configured (integrations.salesEmail, QUOTE_TO_EMAIL, settings.email)";
    if (payload) payload.logger.warn(`[notify] ${msg}`);
    else console.warn(`[notify] ${msg}`);
    return [msg];
  }

  const errors: string[] = [];
  const settled = await Promise.allSettled(jobs.map((j) => j.run));
  settled.forEach((result, i) => {
    if (result.status === "rejected") {
      const msg = `${jobs[i]!.label}: ${(result.reason as Error)?.message ?? String(result.reason)}`;
      errors.push(msg);
      if (payload) payload.logger.warn(`[notify] ${msg}`);
      else console.error(`[notify] ${msg}`);
    }
  });
  return errors;
}

/* ------------------------------ courier ------------------------------ */
async function toCourier(c: Cfg, order: Record<string, unknown>) {
  const l = c.logistics;
  if (!l || !l.provider || l.provider === "none") return null;
  if (l.provider === "webhook" && l.webhookUrl) {
    const r = await post(l.webhookUrl, { type: "shipment", order });
    const j = (await r.json().catch(() => ({}))) as { trackingNumber?: string; trackingUrl?: string; courier?: string };
    return { courier: j.courier ?? "Courier", trackingNumber: j.trackingNumber, trackingUrl: j.trackingUrl };
  }
  // Aramex and Quiqup need account credentials from the client; their adapters plug in here.
  throw new Error(`${l.provider} is selected but its credentials are not set up yet`);
}

/* ------------------------------- hooks ------------------------------- */
const logLine = (text: string) => ({ at: new Date().toISOString(), text });

export const onOrderChange: CollectionAfterChangeHook = async ({ doc, previousDoc, operation, req }) => {
  if (req.context?.skipIntegrations) return doc;
  const c = await cfg(req.payload);
  const notes: { at: string; text: string }[] = [];
  const patch: Record<string, unknown> = {};

  if (operation === "create") {
    const itemLines = formatOrderItems(doc.items);
    const notifyErrors = await notify(
      c,
      `New order ${doc.orderNumber} · AED ${doc.total}`,
      [`${doc.name} · ${doc.phone} · ${doc.email}`, ...itemLines, `Payment: ${doc.paymentMethod} (${doc.paymentStatus ?? "pending"})`],
      doc,
      req.payload,
      doc.email ? String(doc.email).trim() : undefined
    );
    for (const err of notifyErrors) notes.push(logLine(err));

    // Only send immediate customer order confirmation for offline payment methods (COD / bank transfer).
    // Card orders wait until paymentStatus transitions to "paid" to prevent premature confirmation emails.
    const isUnpaidCard = doc.paymentMethod === "card" && doc.paymentStatus !== "paid";
    if (doc.email && !isUnpaidCard) {
      const custLines = [
        `Hello ${doc.name},`,
        "",
        `Thank you for your order with Zabeel Feed. Your order reference is ${doc.orderNumber}.`,
        "",
        "Order summary:",
        ...itemLines,
        "",
        `Total: AED ${doc.total}`,
        `Payment method: ${doc.paymentMethod}`,
        ...(doc.paymentMethod === "transfer" && c.transferDetails ? ["", "Bank transfer details:", c.transferDetails] : []),
        "",
        "Our Dubai team will review availability and contact you to confirm delivery arrangements.",
      ];
      await sendEmail([String(doc.email).trim()], `Order received · ${doc.orderNumber} | Zabeel Feed`, custLines.join("\n")).catch((e) => {
        const msg = `Customer email: ${(e as Error).message}`;
        req.payload.logger.warn(`[order] ${msg}`);
        notes.push(logLine(msg));
      });
    } else if (isUnpaidCard) {
      notes.push(logLine("Customer confirmation deferred until card payment is confirmed"));
    }
    try {
      const s = await toCrm(c, { email: doc.email, name: doc.name, phone: doc.phone, company: doc.company, kind: "order", data: { order: doc } });
      if (s === "sent") notes.push(logLine("Sent to CRM"));
    } catch (e) {
      notes.push(logLine(`CRM: ${(e as Error).message}`));
    }
  }

  const sendWhen = c.logistics?.sendWhen ?? "confirmed";
  if (doc.fulfilment === sendWhen && previousDoc?.fulfilment !== sendWhen && !doc.sentToCourier) {
    try {
      const r = await toCourier(c, doc);
      if (r) {
        Object.assign(patch, { courier: r.courier, trackingNumber: r.trackingNumber ?? doc.trackingNumber, trackingUrl: r.trackingUrl ?? doc.trackingUrl, sentToCourier: new Date().toISOString() });
        notes.push(logLine(`Sent to ${r.courier}`));
      }
    } catch (e) {
      notes.push(logLine(`Courier: ${(e as Error).message}`));
    }
  }
  if (operation === "update" && previousDoc && previousDoc.fulfilment !== doc.fulfilment) {
    notes.push(logLine(`Status changed to ${doc.fulfilment}`));
    // Send customer status / cancellation update email when Resend is configured.
    if (doc.email && ["confirmed", "packed", "dispatched", "delivered", "cancelled"].includes(String(doc.fulfilment))) {
      const statusLabel: Record<string, string> = {
        confirmed: "Confirmed",
        packed: "Packed",
        dispatched: "Out for delivery",
        delivered: "Delivered",
        cancelled: "Cancelled",
      };
      const lines = [
        `Hello ${doc.name},`,
        "",
        `Your Zabeel Feed order ${doc.orderNumber} status is now: ${statusLabel[doc.fulfilment] ?? doc.fulfilment}.`,
        ...(doc.fulfilment === "dispatched" && doc.trackingNumber
          ? ["", `Tracking: ${doc.courier ? doc.courier + " — " : ""}${doc.trackingNumber}${doc.trackingUrl ? ` (${doc.trackingUrl})` : ""}`]
          : []),
        "",
        "Thank you for shopping with Zabeel Feed.",
      ];
      await sendEmail([String(doc.email).trim()], `Order ${doc.orderNumber} · ${statusLabel[doc.fulfilment] ?? doc.fulfilment}`, lines.join("\n")).catch((e) => {
        notes.push(logLine(`Status email: ${(e as Error).message}`));
      });
    }
    // Restore stockQty when an order transitions to cancelled.
    if (doc.fulfilment === "cancelled" && previousDoc.fulfilment !== "cancelled" && Array.isArray(doc.items)) {
      try {
        const { sql } = await import("@payloadcms/db-postgres");
        const drizzle = (req.payload.db as unknown as { drizzle: { execute: (q: unknown) => Promise<unknown> } }).drizzle;
        for (const it of doc.items as { product?: number | { id?: number }; pack?: string; qty?: number }[]) {
          const pid = typeof it.product === "object" ? Number(it.product?.id) : Number(it.product);
          const qty = Math.floor(Number(it.qty) || 0);
          if (!pid || qty <= 0) continue;
          if (it.pack) {
            await drizzle.execute(sql`
              UPDATE "products_variations"
              SET "stock_qty" = "stock_qty" + ${qty}
              WHERE "_parent_id" = ${pid} AND "label" = ${it.pack} AND "stock_qty" IS NOT NULL
            `);
          } else {
            await drizzle.execute(sql`
              UPDATE "products"
              SET "stock_qty" = "stock_qty" + ${qty}
              WHERE "id" = ${pid} AND "stock_qty" IS NOT NULL
            `);
          }
        }
        notes.push(logLine("Stock restored on cancellation"));
      } catch (e) {
        notes.push(logLine(`Stock restore skipped: ${(e as Error).message}`));
      }
    }
  }
  if (operation === "update" && previousDoc && previousDoc.paymentStatus !== doc.paymentStatus) {
    notes.push(logLine(`Payment ${doc.paymentStatus}`));
    if (doc.email && doc.paymentStatus === "paid") {
      const itemLines = formatOrderItems(doc.items);
      const paidLines = [
        `Hello ${doc.name},`,
        "",
        `We have received payment of AED ${doc.total} for your order ${doc.orderNumber}.`,
        ...(itemLines.length ? ["", "Order summary:", ...itemLines] : []),
        "",
        "Our Dubai team will confirm delivery arrangements shortly.",
        "",
        "Thank you for shopping with Zabeel Feed.",
      ];
      await sendEmail([String(doc.email).trim()], `Payment received · ${doc.orderNumber} | Zabeel Feed`, paidLines.join("\n")).catch((e) => {
        const msg = `Payment email: ${(e as Error).message}`;
        req.payload.logger.warn(`[order] ${msg}`);
        notes.push(logLine(msg));
      });
    }
  }

  if (notes.length || Object.keys(patch).length) {
    await req.payload.update({
      collection: "orders",
      id: doc.id,
      data: { ...patch, log: [...((doc.log as unknown[]) ?? []), ...notes] },
      overrideAccess: true,
      context: { skipIntegrations: true },
      req,
    });
  }
  return doc;
};

export const onQuoteChange: CollectionAfterChangeHook = async ({ doc, operation, req }) => {
  if (operation !== "create" || req.context?.skipIntegrations) return doc;
  const c = await cfg(req.payload);
  await notify(
    c,
    `Quote request ${doc.ref} · ${doc.company}`,
    [`${doc.name} · ${doc.phone} · ${doc.email}`, `${doc.type ?? ""} · ${doc.location ?? ""}`, `Products: ${doc.products ?? ""}`, `Quantity: ${doc.quantity ?? ""}`, doc.message ?? ""],
    doc,
    req.payload,
    doc.email ? String(doc.email).trim() : undefined
  );
  try {
    await toCrm(c, { email: doc.email, name: doc.name, phone: doc.phone, company: doc.company, kind: "quote", data: { quote: doc } });
  } catch (e) {
    req.payload.logger.warn(`CRM quote sync: ${(e as Error).message}`);
  }
  return doc;
};

export const onCustomerChange: CollectionAfterChangeHook = async ({ doc, operation, req }) => {
  if (operation !== "create") return doc;
  const c = await cfg(req.payload);
  try {
    await toCrm(c, { email: doc.email, name: doc.name, phone: doc.phone, company: doc.company, kind: "customer", data: { customer: { ...doc, hash: undefined, salt: undefined } } });
  } catch (e) {
    req.payload.logger.warn(`CRM customer sync: ${(e as Error).message}`);
  }
  return doc;
};
