// Test harness: build the modern export HTML in Node (mirrors the browser
// pipeline), convert it through html-docx-js, and save the artifacts for
// inspection. Run from the modern/ directory:
//   node scripts/TestExport.mjs
import { build } from "rolldown";
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.resolve(here, "../../test-export");
mkdirSync(outDir, { recursive: true });

// Bundle WordExport.js with the Vite alias (@ -> src) resolved.
const entry = path.resolve(here, "../src/Utils/WordExport.js");
const outfile = path.join(outDir, "wordexport.bundle.cjs");
await build({
  input: entry,
  resolve: { alias: { "@": path.resolve(here, "../src"), "@data": path.resolve(here, "../../data") } },
  platform: "node",
  output: { format: "cjs", file: outfile },
  logLevel: "warn",
});

const mod = await import("file://" + outfile);
const { BuildWordHtml, DefaultWordOptions } = mod;

// Global shims the module expects.
globalThis.window = globalThis.window || globalThis;

const options = { ...DefaultWordOptions };
const html = BuildWordHtml(options);
writeFileSync(path.join(outDir, "modern-export.html"), html);
console.log("HTML length:", html.length);

// Convert with html-docx-js (the vendored lib) in Node. The file needs a
// .cjs extension (sloppy mode for its `with` statements) because this
// package is "type": "module".
const { createRequire } = await import("node:module");
const req = createRequire(import.meta.url);
const { readFileSync } = await import("node:fs");
const vendorCopy = path.join(outDir, "html-docx-js.cjs");
writeFileSync(vendorCopy, readFileSync(path.resolve(here, "../public/vendor/html-docx-js.min.js")));
const htmlDocxLib = req(vendorCopy);
const blob = htmlDocxLib.asBlob(html);
const arrayBuffer = await blob.arrayBuffer();
writeFileSync(path.join(outDir, "modern-export.docx"), Buffer.from(arrayBuffer));
console.log("DOCX size:", Buffer.from(arrayBuffer).length);

// Also count the directory entries for reference.
const liMatches = html.match(/<li style="margin-bottom:4pt;text-align:left"><strong>/g) || [];
console.log("URL directory items:", liMatches.length);
