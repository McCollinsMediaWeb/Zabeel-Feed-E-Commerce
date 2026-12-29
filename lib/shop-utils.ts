export type Variation = { id: number; label: string; price: number; stockQty?: number };
export type ProductCopy = {
  lede: string;
  benefits?: string[];
  description: string;
  feeding?: string[];
  ingredients?: string[];
  packs?: string[];
  seoTitle?: string;
  seoDesc?: string;
};
export type ProductSpec = { heading: string; contentHtml: string };
export type Product = {
  id: number;
  slug: string;
  name: string;
  price: number;
  regular: number;
  purchasable: boolean;
  type: string;
  cats: string[];
  short: string;
  description: string;
  images: string[];
  sku: string;
  inStock: boolean;
  stockQty?: number;
  attributes: { name: string; terms: string[] }[];
  variations?: Variation[];
  specs?: ProductSpec[];
  /* set when the product comes from the admin */
  copy?: ProductCopy;
  vet?: boolean;
  place?: { c: string; s?: string }[];
  featured?: boolean;
  compareAt?: number;
  /* Explicit localization status when viewing /ar */
  untranslated?: boolean;
  missingAr?: string[];
};
/** First line of the live short description is the pack size ("25kg"). */
export function packSize(p: Product): string | null {
  const first = p.short.split("\n")[0]?.trim() ?? "";
  return /^\d+([.,]\d+)?\s?(kg|g|ml|l|lbs?|lb)\b/i.test(first) ? first : null;
}
export function summary(p: Product): string {
  const lines = p.short.split("\n");
  const rest = packSize(p) ? lines.slice(1) : lines;
  return rest.join(" ").trim();
}
/** One or two sentences for headers and meta. */
export function lede(p: Product, max = 220): string {
  const t = summary(p) || p.description.split("\n")[0] || "";
  if (t.length <= max) return t;
  const cut = t.slice(0, max);
  const end = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("! "));
  return end > 60 ? cut.slice(0, end + 1) : cut.replace(/\s+\S*$/, "") + "…";
}

export const fmt = (n: number) =>
  "AED " + n.toLocaleString("en-AE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

