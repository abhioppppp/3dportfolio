import { expect, test, type Page } from "@playwright/test";
import { GPU_BUDGETS } from "@/config/budgets";
import type { RenderTier } from "@/config/quality";
import { journeyScenes, keyframeIndex } from "@/lib/content/journey";
import { focusTargets } from "@/lib/world/layout";

/**
 * Phase 4 and 7 checks (docs/BLUEPRINT.md §Q): every region, stretch scenes included, mounts, fades in and stays
 * within its tier's GPU budgets, and every object has a keyboard-operable DOM equivalent that drives focus mode.
 * SwiftShader renders here (`?gl=any`), so frame rates mean nothing; budgets count work, not speed.
 */
const ENGINE_URL = "/?gl=any&debug=1";

const snapshot = (page: Page) => page.evaluate(() => window.__portfolioEngine!.snapshot());

async function openUniverse(page: Page) {
  await page.goto(ENGINE_URL);
  await expect(page.locator("[data-engine-status]")).toHaveAttribute("data-engine-status", "ready", { timeout: 20_000 });
}

test("every region fades in within its tier's GPU budgets", async ({ page }) => {
  test.slow();
  await openUniverse(page);
  for (const scene of journeyScenes) {
    await page.evaluate((id) => window.scrollTo(0, document.getElementById(id)!.offsetTop), scene.id);
    await expect
      .poll(async () => (await snapshot(page)).regions[scene.id], { timeout: 20_000, message: scene.id })
      .toBe(1);
    // Measure at the scene's keyframe (what the visitor sees there); settling is not needed to count the work.
    const keyframe = keyframeIndex(scene.id)!;
    await expect.poll(async () => (await snapshot(page)).progress, { timeout: 15_000 }).toBeCloseTo(keyframe, 2);
    const s = await snapshot(page);
    const budget = GPU_BUDGETS[s.tier as RenderTier];
    expect(s.calls, `${scene.id} draw calls`).toBeLessThanOrEqual(budget.drawCalls);
    expect(s.triangles, `${scene.id} triangles`).toBeLessThanOrEqual(budget.triangles);
    expect(s.points, `${scene.id} points`).toBeLessThanOrEqual(budget.points);
  }
});

test.describe("focus mode", () => {
  // Reduced motion makes focus moves instant, so each object can be checked without waiting for camera flights.
  test.use({ reducedMotion: "reduce" });

  test("every object has a Focus button that frames it, and Esc releases it", async ({ page }) => {
    test.slow();
    await openUniverse(page);
    const buttons = page.getByRole("button", { name: /^Focus on / });
    await expect(buttons).toHaveCount(focusTargets.length);

    for (const target of focusTargets) {
      const button = page.locator(`#${target.articleId}`).getByRole("button", { name: `Focus on ${target.label}` });
      await button.focus();
      await page.keyboard.press("Enter");
      await expect(button).toHaveAttribute("aria-pressed", "true");
      await expect.poll(async () => (await snapshot(page)).focus).toEqual({ id: target.id, blend: 1 });
      await expect(page.getByRole("group", { name: `Focused: ${target.label}` })).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(button).toHaveAttribute("aria-pressed", "false");
      await expect.poll(async () => (await snapshot(page)).focus).toEqual({ id: null, blend: 0 });
    }
  });

  test("Previous and Next stay within the scene, and Back returns to the route", async ({ page }) => {
    await openUniverse(page);
    const projectTargets = focusTargets.filter((t) => t.sceneId === "projects");
    const [first, second] = projectTargets;
    await page.locator(`#${first!.articleId}`).getByRole("button", { name: /^Focus on / }).click();
    const bar = page.getByRole("group", { name: `Focused: ${first!.label}` });
    await expect(bar.getByRole("button", { name: /^Previous/ })).toBeDisabled();

    await bar.getByRole("button", { name: `Next: ${second!.label}` }).click();
    await expect.poll(async () => (await snapshot(page)).focus.id).toBe(second!.id);
    // The bar brings the newly focused record's article into view.
    await expect(page.locator(`#${second!.articleId}`)).toBeInViewport();

    const secondBar = page.getByRole("group", { name: `Focused: ${second!.label}` });
    await secondBar.getByRole("button", { name: `Previous: ${first!.label}` }).click();
    await expect.poll(async () => (await snapshot(page)).focus.id).toBe(first!.id);

    await page.getByRole("button", { name: "Back to galaxy" }).click();
    await expect.poll(async () => (await snapshot(page)).focus).toEqual({ id: null, blend: 0 });
    await expect(page.getByRole("group", { name: /^Focused:/ })).toHaveCount(0);
  });
});

test("focus flies the camera in and back out", async ({ page }) => {
  await openUniverse(page);
  const target = focusTargets.find((t) => t.sceneId === "education")!;
  await page.locator(`#${target.articleId}`).getByRole("button", { name: /^Focus on / }).click();
  await expect.poll(async () => (await snapshot(page)).focus.blend, { timeout: 10_000 }).toBe(1);
  await page.keyboard.press("Escape");
  await expect.poll(async () => (await snapshot(page)).focus, { timeout: 10_000 }).toEqual({ id: null, blend: 0 });
});
