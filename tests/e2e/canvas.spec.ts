import { expect, test, type Page } from "@playwright/test";
import { GPU_BUDGETS } from "@/config/budgets";
import { QUALITY_TIERS, type RenderTier } from "@/config/quality";
import { keyframeIndex } from "@/lib/content/journey";

/**
 * Phase 2 engine checks (docs/BLUEPRINT.md §Q Phase 2). Headless Chromium renders WebGL with SwiftShader, which the
 * capability check treats as "no usable GPU", so these tests pass `?gl=any` to let software rendering through.
 */
const ENGINE_URL = "/?gl=any&debug=1";

const status = (page: Page) => page.locator("[data-engine-status]");
const snapshot = (page: Page) => page.evaluate(() => window.__portfolioEngine!.snapshot());

async function waitReady(page: Page) {
  await expect(status(page)).toHaveAttribute("data-engine-status", "ready", { timeout: 20_000 });
}

test("software-only rendering keeps the static page (no ?gl=any)", async ({ page }) => {
  await page.goto("/");
  await expect(status(page)).toHaveAttribute("data-engine-status", "unsupported");
  await expect(page.locator("canvas")).toHaveCount(0);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});

test("without WebGL the page stays readable and explains why", async ({ page }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...rest: unknown[]) {
      if (type.startsWith("webgl")) return null;
      return (original as (...a: unknown[]) => RenderingContext | null).call(this, type, ...rest);
    } as typeof HTMLCanvasElement.prototype.getContext;
  });
  await page.goto(ENGINE_URL);
  await expect(status(page)).toHaveAttribute("data-engine-status", "unsupported");
  await expect(page.getByRole("status")).toContainText("cannot show the 3D view");
  await expect(page.locator("canvas")).toHaveCount(0);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Abhinav Anand");
});

test("the engine draws its first frame within budget, behind the document", async ({ page }) => {
  await page.goto(ENGINE_URL);
  await waitReady(page);
  expect(await page.evaluate(() => performance.getEntriesByName("first-3d-frame").length)).toBe(1);
  await expect(page.locator("canvas")).toHaveCount(1);
  await expect(status(page)).toHaveAttribute("aria-hidden", "true");

  const s = await snapshot(page);
  const tier = s.tier as RenderTier;
  // The starfield, plus the Arrival region once it has compiled and faded in.
  expect(s.points).toBeGreaterThanOrEqual(QUALITY_TIERS[tier].starfieldPoints);
  expect(s.points).toBeLessThanOrEqual(GPU_BUDGETS[tier].points);
  expect(s.calls).toBeLessThanOrEqual(GPU_BUDGETS[tier].drawCalls);
  expect(s.triangles).toBeLessThanOrEqual(GPU_BUDGETS[tier].triangles);
  expect(s.dpr).toBeLessThanOrEqual(QUALITY_TIERS[tier].dpr[1]);
});

test("scroll drives the camera to the next keyframe", async ({ page }) => {
  await page.goto(ENGINE_URL);
  await waitReady(page);
  expect((await snapshot(page)).progress).toBe(0);
  await page.evaluate(() => window.scrollTo(0, document.getElementById("education")!.offsetTop));
  await expect.poll(async () => (await snapshot(page)).progress, { timeout: 10_000 }).toBeGreaterThan(0.99);
  // SwiftShader draws a few frames per second, so the damped camera needs longer to settle than on a GPU.
  await expect.poll(async () => (await snapshot(page)).settled, { timeout: 25_000 }).toBe(true);
});

test("a lost context offers Restore 3D, which brings the canvas back", async ({ page }) => {
  await page.goto(ENGINE_URL);
  await waitReady(page);
  await page.evaluate(() =>
    document.querySelector("canvas")!.getContext("webgl2")!.getExtension("WEBGL_lose_context")!.loseContext(),
  );
  await expect(status(page)).toHaveAttribute("data-engine-status", "lost");
  await page.getByRole("button", { name: "Restore 3D" }).click();
  await waitReady(page);
  await expect(page.locator("canvas")).toHaveCount(1);
});

test("Save-Data waits for the visitor before loading the engine", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(Navigator.prototype, "connection", {
      configurable: true,
      get: () => ({ saveData: true, effectiveType: "4g" }),
    });
  });
  await page.goto(ENGINE_URL);
  await expect(status(page)).toHaveAttribute("data-engine-status", "deferred");
  await expect(page.locator("canvas")).toHaveCount(0);
  await page.getByRole("button", { name: "Load the 3D universe" }).click();
  await waitReady(page);
});

test.describe("reduced motion", () => {
  test.use({ reducedMotion: "reduce" });

  test("skips the intro and cuts to keyframes", async ({ page }) => {
    await page.goto(ENGINE_URL);
    await waitReady(page);
    expect((await snapshot(page)).introBlend).toBe(1);
    await page.evaluate(() => window.scrollTo(0, document.getElementById("education")!.offsetTop));
    await expect.poll(async () => (await snapshot(page)).progress, { timeout: 10_000 }).toBe(keyframeIndex("education"));
  });
});
