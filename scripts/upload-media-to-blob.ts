/**
 * Uploads existing local media files (public/products/*, raster public/img/*, public/video/*)
 * to Payload Media (Vercel Blob) and links them ONLY into empty Admin fields.
 *
 * Rules:
 * - Defaults to DRY RUN (no uploads, no DB writes). Pass `--apply` to upload & link.
 * - Skips SVG files (public/img/logo.svg stays static for Admin branding only).
 * - Deduplicates by filename so re-running never duplicates Media records.
 * - Never overwrites admin-uploaded images or videos.
 * - Never deletes any local files.
 *
 * Usage:
 *   node scripts/run.mjs scripts/upload-media-to-blob.ts          # dry run
 *   node scripts/run.mjs scripts/upload-media-to-blob.ts --apply  # upload & link
 */
import fs from "fs";
import path from "path";

const args = process.argv.slice(3);
const apply = args.includes("--apply");

const MIME: Record<string, string> = {
  ".webp": "image/webp",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".gif": "image/gif",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
};

type Asset = { relPath: string; absPath: string; filename: string; mime: string; size: number };
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Doc = Record<string, any>;

function collect(): Asset[] {
  const dirs = ["public/products", "public/img", "public/video"];
  const out: Asset[] = [];
  for (const dir of dirs) {
    const absDir = path.resolve(dir);
    if (!fs.existsSync(absDir)) continue;
    for (const name of fs.readdirSync(absDir).sort()) {
      const ext = path.extname(name).toLowerCase();
      if (!MIME[ext]) continue; // skips .svg, .DS_Store, etc.
      const absPath = path.join(absDir, name);
      const st = fs.statSync(absPath);
      if (!st.isFile()) continue;
      out.push({
        relPath: "/" + path.relative(path.resolve("public"), absPath).replace(/\\/g, "/"),
        absPath,
        filename: name,
        mime: MIME[ext]!,
        size: st.size,
      });
    }
  }
  return out;
}

const SLIDE_IMGS = ["/img/facility.jpg", "/img/grain.jpg", "/img/gallery-horse.jpg", "/img/hero-poster.jpg"];
const CAT_IMGS: Record<string, string> = {
  horses: "/img/gallery-horse.jpg",
  camels: "/img/tile-stables.jpg",
  livestock: "/img/tile-feed.jpg",
  birds: "/img/grain.jpg",
  exotics: "/img/facility.jpg",
  poultry: "/img/tile-feed.jpg",
  supplements: "/img/grain.jpg",
  fibres: "/img/tile-horse.jpg",
  cereals: "/img/grain.jpg",
};

async function main() {
  const assets = collect();
  const totalMb = (assets.reduce((s, a) => s + a.size, 0) / 1024 / 1024).toFixed(2);
  console.log(`\n=== Upload Media to Blob (${apply ? "APPLY" : "DRY RUN"}) ===`);
  console.log(`Eligible files (excluding SVG): ${assets.length} (${totalMb} MB)`);
  console.log(`  public/products: ${assets.filter((a) => a.relPath.startsWith("/products/")).length}`);
  console.log(`  public/img (raster): ${assets.filter((a) => a.relPath.startsWith("/img/")).length} (includes logo.png & logo-white.png; excludes logo.svg)`);
  console.log(`  public/video: ${assets.filter((a) => a.relPath.startsWith("/video/")).length}`);

  if (!apply) {
    console.log("\nDry run complete — NO files uploaded and NO DB changes made.");
    console.log("Local files will NOT be deleted.");
    console.log("To upload & link to empty Admin fields, ensure DATABASE_URL + BLOB_READ_WRITE_TOKEN are set and run:");
    console.log("  node scripts/run.mjs scripts/upload-media-to-blob.ts --apply");
    process.exit(0);
  }

  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    console.error("BLOB_READ_WRITE_TOKEN is not set — refusing to upload to local disk.");
    process.exit(1);
  }

  const { default: config } = await import("../payload.config");
  const { getPayload } = await import("payload");
  const payload = await getPayload({ config: await config });

  // Index existing Media docs by filename
  const existingMedia = await payload.find({ collection: "media", limit: 5000, depth: 0, overrideAccess: true });
  const idByFilename = new Map<string, number | string>();
  for (const m of existingMedia.docs as Doc[]) {
    if (m.filename) idByFilename.set(String(m.filename), m.id);
  }

  const idByRel = new Map<string, number | string>();
  let uploaded = 0;
  let reused = 0;
  for (const a of assets) {
    const found = idByFilename.get(a.filename);
    if (found != null) {
      idByRel.set(a.relPath, found);
      reused++;
      continue;
    }
    const created = await payload.create({
      collection: "media",
      overrideAccess: true,
      filePath: a.absPath,
      data: { alt: a.filename.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ") },
    });
    idByFilename.set(a.filename, created.id);
    idByRel.set(a.relPath, created.id);
    uploaded++;
  }
  console.log(`Media records: ${uploaded} uploaded, ${reused} reused.`);

  // Link to Products (only where images[] is empty)
  let linkedProducts = 0;
  const prods = await payload.find({ collection: "products", limit: 5000, depth: 0, overrideAccess: true });
  for (const p of prods.docs as Doc[]) {
    if (Array.isArray(p.images) && p.images.length > 0) continue;
    const legacy = Array.isArray(p.legacyImages) ? (p.legacyImages as Doc[]) : [];
    const ids = legacy.map((x) => idByRel.get(String(x.url))).filter((x) => x != null) as (number | string)[];
    // Include new Energy Gold 4th image if applicable
    if (p.legacyId === 1600) {
      const extra = idByRel.get("/products/energy-gold-5l-3.webp");
      if (extra != null && !ids.includes(extra)) ids.push(extra);
    }
    if (!ids.length) continue;
    await payload.update({ collection: "products", id: p.id, data: { images: ids }, overrideAccess: true, context: { skipIntegrations: true } });
    linkedProducts++;
  }

  // Link to Categories (only where image is empty)
  let linkedCats = 0;
  const cats = await payload.find({ collection: "categories", limit: 500, depth: 0, overrideAccess: true });
  for (const c of cats.docs as Doc[]) {
    if (c.image) continue;
    const id = idByRel.get(CAT_IMGS[String(c.slug)] ?? "");
    if (!id) continue;
    await payload.update({ collection: "categories", id: c.id, data: { image: id }, overrideAccess: true });
    linkedCats++;
  }

  // Link to Pages (/about heroImage, /media gallery[].image)
  let linkedPages = 0;
  const pages = await payload.find({ collection: "pages", limit: 500, depth: 0, overrideAccess: true });
  for (const pg of pages.docs as Doc[]) {
    const patch: Doc = {};
    if (!pg.heroImage && pg.heroImageFallback) {
      const id = idByRel.get(String(pg.heroImageFallback));
      if (id) patch.heroImage = id;
    }
    if (Array.isArray(pg.gallery) && pg.gallery.some((g: Doc) => !g.image && g.fallbackUrl)) {
      patch.gallery = (pg.gallery as Doc[]).map((g) => {
        if (g.image) return g;
        const id = idByRel.get(String(g.fallbackUrl ?? ""));
        return id ? { ...g, image: id } : g;
      });
    }
    if (Object.keys(patch).length) {
      await payload.update({ collection: "pages", id: pg.id, data: patch, overrideAccess: true });
      linkedPages++;
    }
  }

  // Link Settings logos & shareImage (only where empty)
  const settings = (await payload.findGlobal({ slug: "settings", depth: 0, overrideAccess: true })) as Doc;
  const sPatch: Doc = {};
  if (!settings.logo && idByRel.get("/img/logo.png")) sPatch.logo = idByRel.get("/img/logo.png");
  if (!settings.logoLight && idByRel.get("/img/logo-white.png")) sPatch.logoLight = idByRel.get("/img/logo-white.png");
  if (!settings.shareImage && idByRel.get("/img/hero-poster.jpg")) sPatch.shareImage = idByRel.get("/img/hero-poster.jpg");
  if (Object.keys(sPatch).length) await payload.updateGlobal({ slug: "settings", data: sPatch, overrideAccess: true });

  // Link Footer watermarkImage (only where empty)
  const footer = (await payload.findGlobal({ slug: "footer", depth: 0, overrideAccess: true })) as Doc;
  if (!footer.watermarkImage && idByRel.get("/img/texture.jpg")) {
    await payload.updateGlobal({ slug: "footer", data: { watermarkImage: idByRel.get("/img/texture.jpg") }, overrideAccess: true });
  }

  // Link Homepage hero media, about image, facility slide images (only where empty)
  const home = (await payload.findGlobal({ slug: "homepage", depth: 0, overrideAccess: true })) as Doc;
  const hPatch: Doc = {};
  const hero = { ...(home.hero ?? {}) };
  let heroDirty = false;
  if (!hero.video && idByRel.get("/video/hero.mp4")) { hero.video = idByRel.get("/video/hero.mp4"); heroDirty = true; }
  if (!hero.videoMobile && idByRel.get("/video/hero-mobile.mp4")) { hero.videoMobile = idByRel.get("/video/hero-mobile.mp4"); heroDirty = true; }
  if (!hero.image && idByRel.get("/img/hero-poster.jpg")) { hero.image = idByRel.get("/img/hero-poster.jpg"); heroDirty = true; }
  if (heroDirty) hPatch.hero = hero;
  if (Array.isArray(home.sections)) {
    let secDirty = false;
    const nextSections = (home.sections as Doc[]).map((sec) => {
      if (sec.blockType === "about" && !sec.image && idByRel.get("/img/tile-stables.jpg")) {
        secDirty = true;
        return { ...sec, image: idByRel.get("/img/tile-stables.jpg") };
      }
      if (sec.blockType === "facility" && Array.isArray(sec.slides)) {
        const nextSlides = (sec.slides as Doc[]).map((sl, k) => {
          if (sl.image) return sl;
          const id = idByRel.get(SLIDE_IMGS[k % SLIDE_IMGS.length]!);
          if (!id) return sl;
          secDirty = true;
          return { ...sl, image: id };
        });
        return { ...sec, slides: nextSlides };
      }
      return sec;
    });
    if (secDirty) hPatch.sections = nextSections;
  }
  if (Object.keys(hPatch).length) await payload.updateGlobal({ slug: "homepage", data: hPatch, overrideAccess: true });

  console.log(`Linked: ${linkedProducts} products, ${linkedCats} categories, ${linkedPages} pages + globals (Settings, Footer, Homepage).`);
  process.exit(0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
