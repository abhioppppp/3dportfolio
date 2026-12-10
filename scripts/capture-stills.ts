/**
 * Captures stills of the real scene from a running production build (Phase 10, docs/BLUEPRINT.md §J.2, §K.8):
 *
 * - `public/stills/arrival-{landscape,portrait}.avif`: the Arrival scene alone, no DOM, shown behind the title until
 *   the canvas draws its first frame (it then crossfades over it) and on devices without the 3D view.
 * - `app/opengraph-image.jpg`: the link preview (1200 × 630): the Arrival hero, name and scene, without the HUD.
 *   JPEG under 300 KB, because WhatsApp drops larger previews.
 *
 * Re-run after any visual change to the Arrival scene or the hero, then commit the files:
 *   npm run build && npm run start      (in one terminal)
 *   npm run stills                      (in another; BASE_URL overrides http://localhost:3000)
 *
 * Renders on this machine's GPU at the High tier with reduced motion (no intro, the keyframe still), sound off.
 * Uses Node's built-in TypeScript type stripping (relative imports, no aliases).
 */
import { mkdirSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { chromium, type Page } from "@playwright/test";
import sharp from "sharp";

const BASE_URL = process.env.BASE_URL ?? "http://localhost:3000";
const root = (p: string) => fileURLToPath(new URL(`../${p}`, import.meta.url));
/** §J.2: the poster should stay under about 60 KB. */
const POSTER_BUDGET_KB = 60;
const PREVIEW_BUDGET_KB = 300;
const SETTINGS = { state: { quality: "high", motion: "reduce", audioEnabled: false }, version: 2 };

/**
 * Hides the DOM above the canvas. `scene`: everything; `hero`: the HUD, route map, scene bar, notices and the plate
 * below the subtitle. Transitions go off everywhere first: Tailwind's `transition` includes `visibility`, so every
 * descendant would otherwise fade its inherited visibility and the screenshot would catch it mid-way.
 */
const hide = (selector: string) =>
  `*, *::before, *::after { transition: none !important; } ${selector} { visibility: hidden !important; }`;
const HIDE = {
  scene: hide("body > *:not([data-engine-status]):not(:has([data-engine-status])), main, footer"),
  hero: hide("header, nav, footer, [role='status'], #arrival > :not(:first-child)"),
};

async function open(width: number, height: number): Promise<Page> {
  const browser = await chromium.launch({ args: ["--use-angle=d3d11", "--ignore-gpu-blocklist", "--enable-gpu"] });
  const page = await browser.newPage({ viewport: { width, height } });
  await page.addInitScript((s) => localStorage.setItem("portfolio-settings", JSON.stringify(s)), SETTINGS);
  await page.goto(`${BASE_URL}/?debug=1`);
  await page.waitForSelector('[data-engine-status="ready"]', { timeout: 30_000 });
  // Let every region fade in and the camera settle.
  await page.waitForFunction(() => window.__portfolioEngine?.snapshot().settled === true, undefined, { timeout: 30_000 });
  await page.waitForTimeout(1500);
  return page;
}

async function poster(name: string, width: number, height: number) {
  const page = await open(width, height);
  await page.addStyleTag({ content: HIDE.scene });
  const png = await page.screenshot();
  await page.context().browser()?.close();
  const out = root(`public/stills/arrival-${name}.avif`);
  await sharp(png).avif({ quality: 42, effort: 9, chromaSubsampling: "4:2:0" }).toFile(out);
  const kb = statSync(out).size / 1024;
  console.log(`${out}: ${kb.toFixed(1)} KB${kb > POSTER_BUDGET_KB ? `  (over the ${POSTER_BUDGET_KB} KB budget)` : ""}`);
}

async function openGraph() {
  const page = await open(1200, 630);
  await page.addStyleTag({ content: HIDE.hero });
  const png = await page.screenshot();
  await page.context().browser()?.close();
  const out = root("app/opengraph-image.jpg");
  await sharp(png).jpeg({ quality: 86, mozjpeg: true }).toFile(out);
  const kb = statSync(out).size / 1024;
  console.log(`${out}: ${kb.toFixed(1)} KB${kb > PREVIEW_BUDGET_KB ? `  (over the ${PREVIEW_BUDGET_KB} KB budget)` : ""}`);
}

mkdirSync(root("public/stills"), { recursive: true });
await poster("landscape", 1600, 1000);
await poster("portrait", 800, 1600);
await openGraph();
