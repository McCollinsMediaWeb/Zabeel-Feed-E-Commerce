const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const MAX_BODY_BYTES = 32 * 1024;

export function isValidEmail(value: unknown): boolean {
  const s = String(value ?? "").trim();
  return s.length > 0 && s.length <= 254 && EMAIL_RE.test(s);
}

export function clip(value: unknown, max: number): string {
  return String(value ?? "").trim().slice(0, max);
}

export function isBodyTooLarge(req: Request, maxBytes = MAX_BODY_BYTES): boolean {
  const len = Number(req.headers.get("content-length") ?? "0");
  return Number.isFinite(len) && len > maxBytes;
}
