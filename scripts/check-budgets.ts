/**
 * JavaScript budgets for CI (docs/BLUEPRINT.md §N.1, §N.5; config/budgets.ts), measured on the production build in
 * `.next`: run after `npm run build`. Sizes are gzip level 9, as in docs/PROGRESS.md.
 *
 * - Initial JS of `/` and `/quick`: every script the prerendered HTML loads.
 * - The post-processing chunk (High tier only), found by the `EffectComposer` it contains.
 * - No single chunk above the engine-chunk budget.
 *
 * `/quick` is held to the route budget (185 KB): its own 50 KB target waits on the owner's decision (Phase 3).
 * Exits 1 on any breach. Uses Node's built-in TypeScript type stripping (relative imports, no aliases).
 */
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";
import { JS_BUDGETS_KB } from "../config/budgets.ts";

const NEXT = fileURLToPath(new URL("../.next/", import.meta.url));
const kb = (bytes: number) => bytes / 1024;
const gz = (file: string) => gzipSync(readFileSync(file), { level: 9 }).length;

const failures: string[] = [];
function check(label: string, sizeKb: number, budgetKb: number) {
  const ok = sizeKb <= budgetKb;
  console.log(`${ok ? "ok  " : "OVER"} ${label}: ${sizeKb.toFixed(1)} KB (budget ${budgetKb} KB)`);
  if (!ok) failures.push(label);
}

function initialJs(page: string): number {
  const html = readFileSync(join(NEXT, "server/app", `${page}.html`), "utf8");
  const srcs = [...html.matchAll(/<script[^>]+src="\/_next\/([^"?]+)/g)].map((m) => m[1]!);
  if (srcs.length === 0) throw new Error(`No scripts found in ${page}.html: has the build changed?`);
  return kb(srcs.reduce((sum, src) => sum + gz(join(NEXT, src)), 0));
}

check("/ initial JS", initialJs("index"), JS_BUDGETS_KB.routeInitial);
check("/quick initial JS", initialJs("quick"), JS_BUDGETS_KB.routeInitial);

const chunkDir = join(NEXT, "static/chunks");
const chunks = readdirSync(chunkDir, { recursive: true, encoding: "utf8" })
  .filter((f) => f.endsWith(".js"))
  .map((f) => ({ file: f, text: readFileSync(join(chunkDir, f), "utf8") }));

const postfx = chunks.filter((c) => c.text.includes("EffectComposer"));
if (postfx.length === 0) failures.push("post-processing chunk not found");
for (const c of postfx) check(`post-processing chunk ${c.file}`, kb(gz(join(chunkDir, c.file))), JS_BUDGETS_KB.postfxChunk);

const largest = chunks
  .map((c) => ({ file: c.file, size: kb(gz(join(chunkDir, c.file))) }))
  .sort((a, b) => b.size - a.size)[0]!;
check(`largest chunk ${largest.file}`, largest.size, JS_BUDGETS_KB.experienceChunk);

if (failures.length) {
  console.error(`\n${failures.length} budget(s) failed: ${failures.join(", ")}`);
  process.exit(1);
}
