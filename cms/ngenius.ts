/**
 * Network International (N-Genius Online) hosted payment page.
 * Secret: NGENIUS_API_KEY (Vercel environment variable). Outlet reference and test/live mode come from Admin → Integrations.
 * Docs: https://docs.ngenius-payments.com
 */
type Mode = "sandbox" | "live";
const base = (mode: Mode) =>
  mode === "live" ? "https://api-gateway.ngenius-payments.com" : "https://api-gateway.sandbox.ngenius-payments.com";

async function token(mode: Mode) {
  const key = process.env.NGENIUS_API_KEY;
  if (!key) throw new Error("NGENIUS_API_KEY is not set");
  const r = await fetch(`${base(mode)}/identity/auth/access-token`, {
    method: "POST",
    headers: { Authorization: `Basic ${key}`, "Content-Type": "application/vnd.ni-identity.v1+json", Accept: "application/vnd.ni-identity.v1+json" },
  });
  if (!r.ok) throw new Error(`N-Genius auth failed (${r.status})`);
  return ((await r.json()) as { access_token: string }).access_token;
}

export async function createPayment(opts: {
  mode: Mode;
  outletRef: string;
  amountAED: number;
  orderNumber: string;
  email: string;
  redirectUrl: string;
}) {
  const t = await token(opts.mode);
  const r = await fetch(`${base(opts.mode)}/transactions/outlets/${opts.outletRef}/orders`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${t}`,
      "Content-Type": "application/vnd.ni-payment.v2+json",
      Accept: "application/vnd.ni-payment.v2+json",
    },
    body: JSON.stringify({
      action: "PURCHASE",
      amount: { currencyCode: "AED", value: Math.round(opts.amountAED * 100) },
      emailAddress: opts.email,
      merchantOrderReference: opts.orderNumber,
      merchantAttributes: { redirectUrl: opts.redirectUrl, skipConfirmationPage: true },
    }),
  });
  if (!r.ok) throw new Error(`N-Genius order failed (${r.status})`);
  const j = (await r.json()) as { reference: string; _links: { payment: { href: string } } };
  return { reference: j.reference, url: j._links.payment.href };
}

/** Returns "paid", "failed" or "pending" for a gateway order reference. */
export async function paymentState(mode: Mode, outletRef: string, reference: string) {
  const t = await token(mode);
  const r = await fetch(`${base(mode)}/transactions/outlets/${outletRef}/orders/${reference}`, {
    headers: { Authorization: `Bearer ${t}`, Accept: "application/vnd.ni-payment.v2+json" },
  });
  if (!r.ok) return "pending";
  const j = (await r.json()) as { _embedded?: { payment?: { state?: string }[] } };
  const s = j._embedded?.payment?.[0]?.state ?? "";
  if (["CAPTURED", "PURCHASED", "AUTHORISED"].includes(s)) return "paid";
  if (["FAILED", "DECLINED", "CANCELLED", "REVERSED"].includes(s)) return "failed";
  return "pending";
}
