import { headers } from "next/headers";
import type { Lang } from "./i18n";

/** Reads the active storefront locale set by middleware.ts (defaults to "en"). */
export async function getLang(): Promise<Lang> {
  try {
    const h = await headers();
    return h.get("x-zf-lang") === "ar" ? "ar" : "en";
  } catch {
    return "en";
  }
}
