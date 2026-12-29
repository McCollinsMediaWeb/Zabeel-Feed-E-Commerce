// Bundles a TypeScript script with the admin config and runs it with plain Node.
import { build } from "esbuild";
import { pathToFileURL } from "url";
import path from "path";
const entry = process.argv[2];
const out = path.resolve(".cache/run-" + path.basename(entry, ".ts") + ".mjs");
await build({
  entryPoints: [entry],
  bundle: true,
  platform: "node",
  format: "esm",
  target: "node20",
  outfile: out,
  packages: "external",
  loader: { ".json": "json" },
  banner: { js: "import { createRequire } from 'module'; const require = createRequire(import.meta.url);" },
  logLevel: "warning",
});
await import(pathToFileURL(out).href);
