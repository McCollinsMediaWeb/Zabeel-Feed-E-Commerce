/**
 * Shared localization helpers for Payload CMS schemas.
 * Default locale ("en") is required; secondary locales (e.g. "ar") may be saved incomplete.
 */
export const LOCALES = ["en", "ar"] as const;
export type AppLocale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: AppLocale = "en";

export function requiredEn(message = "Required in English") {
  return (val: unknown, args?: { req?: { locale?: string | null } }) => {
    const locale = args?.req?.locale ?? DEFAULT_LOCALE;
    if (locale !== DEFAULT_LOCALE) return true;
    if (val === undefined || val === null) return message;
    if (typeof val === "string" && val.trim() === "") return message;
    return true;
  };
}
