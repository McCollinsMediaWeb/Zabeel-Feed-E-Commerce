/**
 * Imports WooCommerce `Meta: product_features_*` (nutrient tables, feeding recommendations,
 * storage instructions, good feeding practices, directions for use) into Payload Products.specs.
 *
 * Rules:
 * - Defaults to DRY RUN (no DB writes). Pass `--apply` to write changes to Postgres.
 * - Matches by WooCommerce ID (`legacyId`) or SKU.
 * - Skips draft products (`Published !== "1"`) and variations.
 * - Sanitizes HTML with a strict allowlist; strips scripts, event handlers, styles, classes, data-* attributes.
 * - NEVER changes existing images, legacyImages, prices, variations, descriptions, short, lede, or names.
 *
 * Usage:
 *   node scripts/run.mjs scripts/import-wc-features.ts path/to/wc-export.csv                       # dry run
 *   node scripts/run.mjs scripts/import-wc-features.ts path/to/wc-export.csv --apply --only-empty  # never overwrite edited specs
 *   node scripts/run.mjs scripts/import-wc-features.ts path/to/wc-export.csv --apply               # apply to DB
 */
import fs from "fs";
import path from "path";

type Spec = { heading: string; contentHtml: string };
type LocalProd = { id: number; slug: string; name: string; sku?: string; images?: string[] };

const args = process.argv.slice(3);
const apply = args.includes("--apply");
const onlyEmpty = args.includes("--only-empty");
const csvArg = args.find((a) => !a.startsWith("--"));
const defaultCsv = path.resolve("wc-export.csv");
const csvPath = csvArg ? path.resolve(csvArg) : defaultCsv;

/* -------------------- RFC 4180 CSV parser -------------------- */
function parseCsv(text: string): { headers: string[]; rows: Record<string, string>[] } {
  const input = text.replace(/^\uFEFF/, "");
  const records: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < input.length; i++) {
    const ch = input[i]!;
    if (inQuotes) {
      if (ch === '"') {
        if (input[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(field);
      field = "";
    } else if (ch === "\r") {
      if (input[i + 1] === "\n") i++;
      row.push(field);
      records.push(row);
      row = [];
      field = "";
    } else if (ch === "\n") {
      row.push(field);
      records.push(row);
      row = [];
      field = "";
    } else {
      field += ch;
    }
  }
  if (field.length || row.length) {
    row.push(field);
    records.push(row);
  }
  const headers = records[0] ?? [];
  const rows = records
    .slice(1)
    .filter((r) => r.some((v) => v.trim() !== ""))
    .map((r) => Object.fromEntries(headers.map((h, i) => [h, r[i] ?? ""])));
  return { headers, rows };
}

/* -------------------- strict HTML sanitizer -------------------- */
const ALLOWED_TAGS = new Set(["table", "thead", "tbody", "tfoot", "tr", "th", "td", "ul", "ol", "li", "p", "br", "b", "strong", "i", "em"]);
const ALLOWED_ATTRS: Record<string, Set<string>> = {
  td: new Set(["colspan", "rowspan"]),
  th: new Set(["colspan", "rowspan"]),
};

function cleanHeading(raw: string, content: string, seen: Set<string>): string {
  let h = raw.replace(/\s+/g, " ").replace(/\s*:\s*$/, "").trim();
  if (/^benifits$/i.test(h)) h = "Benefits";
  // Known WooCommerce quirk on Zabeel Eco-Gut (ID 1010): slot 6 duplicates "Good Feeding Practices" for directions text.
  if (h === "Good Feeding Practices" && seen.has(h) && /ready meal feed|to be fed directly/i.test(content)) {
    h = "Directions for Use";
  }
  return h;
}

function sanitizeHtml(raw: string): string {
  let s = raw
    .replace(/\r\n/g, "\n")
    // Fix broken Maize table cell: <td style="text-align: center;"4.5</td>
    .replace(/<td([^>]*)"(\d)/gi, "<td$1>$2")
    // Remove script/style/iframe/object/embed elements including contents
    .replace(/<(script|style|iframe|object|embed|svg|math)[^>]*>[\s\S]*?<\/\1>/gi, "")
    .replace(/<(script|style|iframe|object|embed|img|input|link|meta)[^>]*\/?>/gi, "")
    .replace(/&nbsp;/gi, " ");

  // Allowlist tags & attributes only
  s = s.replace(/<\/?([a-zA-Z0-9]+)\b([^>]*)>/g, (_full, tagRaw: string, attrsRaw: string) => {
    const tag = tagRaw.toLowerCase();
    const isClose = _full.startsWith("</");
    if (!ALLOWED_TAGS.has(tag)) return "";
    if (isClose) return `</${tag}>`;
    if (tag === "br") return "<br />";
    const allowed = ALLOWED_ATTRS[tag];
    if (!allowed) return `<${tag}>`;
    const kept: string[] = [];
    for (const m of attrsRaw.matchAll(/([a-zA-Z0-9-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|(\d+))/g)) {
      const attr = m[1]!.toLowerCase();
      const val = (m[2] ?? m[3] ?? m[4] ?? "").trim();
      if (allowed.has(attr) && /^\d+$/.test(val)) {
        kept.push(`${attr}="${val}"`);
      }
    }
    return kept.length ? `<${tag} ${kept.join(" ")}>` : `<${tag}>`;
  });

  // Wrap plain line breaks outside HTML blocks nicely
  s = s
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/^\s+|\s+$/g, "");
  if (s && !/<(table|ul|ol|p|br)\b/i.test(s)) {
    s = s
      .split(/\n+/)
      .map((line) => `<p>${line.trim()}</p>`)
      .join("\n");
  }
  return s;
}

async function main() {
  if (!fs.existsSync(csvPath)) {
    console.error(`CSV file not found: ${csvPath}`);
    process.exit(1);
  }
  const { headers, rows } = parseCsv(fs.readFileSync(csvPath, "utf8"));
  const indices = [...new Set(headers.map((h) => h.match(/^Meta: product_features_(\d+)_product_feature_heading$/)?.[1]).filter(Boolean).map(Number))].sort((a, b) => a - b);

  const localProds = JSON.parse(fs.readFileSync(path.resolve("lib/products.json"), "utf8")) as LocalProd[];
  const byLegacyId = new Map(localProds.map((p) => [String(p.id), p]));
  const bySku = new Map(localProds.filter((p) => p.sku?.trim()).map((p) => [p.sku!.trim(), p]));

  const plan: { wcId: string; sku: string; name: string; slug: string; specs: Spec[] }[] = [];
  const skippedDrafts: string[] = [];
  const noFeatures: string[] = [];
  const unmatched: string[] = [];
  const imageMismatches: string[] = [];
  const embeddedMedia: string[] = [];
  let variations = 0;
  let totalCsvImgs = 0;

  for (const r of rows) {
    const id = (r["ID"] ?? "").trim();
    const type = (r["Type"] ?? "").trim();
    const pub = (r["Published"] ?? "").trim();
    const sku = (r["SKU"] ?? "").trim();
    const name = (r["Name"] ?? "").trim();

    if (type === "variation") {
      variations++;
      continue;
    }
    if (pub !== "1") {
      skippedDrafts.push(`${id} (${name})`);
      continue;
    }

    const match = byLegacyId.get(id) ?? (sku ? bySku.get(sku) : undefined);
    if (!match) {
      unmatched.push(`${id} (${name}, sku=${sku || "none"})`);
      continue;
    }

    const csvImgs = (r["Images"] ?? "").split(",").map((u) => u.trim()).filter(Boolean);
    totalCsvImgs += csvImgs.length;
    if (csvImgs.length !== (match.images?.length ?? 0)) {
      imageMismatches.push(`${id} ${name}: CSV=${csvImgs.length}, local=${match.images?.length ?? 0}`);
    }

    const specs: Spec[] = [];
    const seen = new Set<string>();
    for (const i of indices) {
      const rawH = (r[`Meta: product_features_${i}_product_feature_heading`] ?? "").trim();
      const rawP = (r[`Meta: product_features_${i}_product_feature_paragraph`] ?? "").trim();
      if (!rawH && !rawP) continue;
      if (/<img\b|<a\b|\.pdf\b|https?:\/\//i.test(rawH + " " + rawP)) {
        embeddedMedia.push(`${id} ${name} [${rawH}]`);
      }
      const heading = cleanHeading(rawH || "Details", rawP, seen);
      const contentHtml = sanitizeHtml(rawP);
      if (!contentHtml) continue;
      seen.add(heading);
      specs.push({ heading, contentHtml });
    }

    if (!specs.length) {
      noFeatures.push(`${id} (${name})`);
      continue;
    }
    plan.push({ wcId: id, sku, name, slug: match.slug, specs });
  }

  console.log(`\n=== WooCommerce product_features_* Import (${apply ? "APPLY" : "DRY RUN"}) ===`);
  console.log(`CSV file: ${csvPath}`);
  console.log(`Rows: ${rows.length} | Variations ignored: ${variations} | Drafts skipped: ${skippedDrafts.length}`);
  if (skippedDrafts.length) console.log(`  Drafts: ${skippedDrafts.join(", ")}`);
  console.log(`Matched published products with specs: ${plan.length}`);
  console.log(`Published products with no specs (unchanged): ${noFeatures.length}${noFeatures.length ? " — " + noFeatures.join(", ") : ""}`);
  console.log(`Unmatched published products: ${unmatched.length}${unmatched.length ? " — " + unmatched.join(", ") : ""}`);
  console.log(`Total CSV image URLs (published): ${totalCsvImgs} | Count mismatches: ${imageMismatches.length}`);
  for (const m of imageMismatches) console.log(`  Image mismatch: ${m}`);
  console.log(`Embedded images/PDFs/links in product_features_*: ${embeddedMedia.length}`);
  for (const e of embeddedMedia) console.log(`  Embedded: ${e}`);
  console.log(`Total spec sections to import: ${plan.reduce((s, p) => s + p.specs.length, 0)}`);
  console.log(`Sample (first 3 products):`);
  for (const p of plan.slice(0, 3)) {
    console.log(`  - ${p.wcId} ${p.name} (/product/${p.slug}): ${p.specs.length} sections [${p.specs.map((s) => s.heading).join(" | ")}]`);
  }

  if (!apply) {
    console.log("\nDry run complete — NO database changes made.");
    console.log("To apply to the connected Neon DB, run:");
    console.log(`  node scripts/run.mjs scripts/import-wc-features.ts "${csvPath}" --apply`);
    process.exit(0);
  }

  if (!(process.env.DATABASE_URI || process.env.DATABASE_URL || process.env.POSTGRES_URL)) {
    console.error("No database connection string set (DATABASE_URL / DATABASE_URI / POSTGRES_URL).");
    process.exit(1);
  }

  const { default: config } = await import("../payload.config");
  const { getPayload } = await import("payload");
  const payload = await getPayload({ config: await config });

  let updated = 0;
  let skippedDb = 0;
  for (const item of plan) {
    const r = await payload.find({
      collection: "products",
      where: {
        or: [
          { legacyId: { equals: Number(item.wcId) } },
          ...(item.sku ? [{ sku: { equals: item.sku } }] : []),
        ],
      },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    });
    const doc = r.docs[0];
    if (!doc) {
      skippedDb++;
      console.warn(`  [skip] Not found in DB: ${item.wcId} ${item.name}`);
      continue;
    }
    const existingSpecs = (doc as { specs?: unknown[] }).specs;
    if (onlyEmpty && Array.isArray(existingSpecs) && existingSpecs.length > 0) {
      skippedDb++;
      continue;
    }
    await payload.update({
      collection: "products",
      id: doc.id,
      overrideAccess: true,
      context: { skipIntegrations: true },
      // ONLY updates `specs` — leaves images, prices, descriptions, variations untouched.
      data: { specs: item.specs },
    });
    updated++;
  }
  console.log(`\nApplied: updated ${updated} products, skipped ${skippedDb} (not yet in DB).`);
  process.exit(0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
