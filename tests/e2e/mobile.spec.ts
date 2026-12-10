import { expect, test, type Page } from "@playwright/test";
import { SHEET } from "@/config/world";
import { focusTargets } from "@/lib/world/layout";

/**
 * Phase 6, the mobile and tablet pass (docs/BLUEPRINT.md §L, §Q). Runs on the mobile project (Pixel 7, touch).
 * SwiftShader stands in for a phone GPU (`?gl=any`), so frame rates mean nothing here; layout and behaviour do.
 */
const ENGINE_URL = "/?gl=any&debug=1";

test.beforeEach(({ isMobile }) => {
  test.skip(!isMobile, "phone layout and touch rules");
});

async function openUniverse(page: Page) {
  await page.goto(ENGINE_URL);
  await expect(page.locator("[data-engine-status]")).toHaveAttribute("data-engine-status", "ready", { timeout: 20_000 });
}

/** The plate's top edge as a share of the viewport height, with the section's top at the viewport's. */
async function plateTopAtSection(page: Page, id: string) {
  return page.evaluate((sceneId) => {
    const section = document.getElementById(sceneId)!;
    window.scrollTo({ top: section.getBoundingClientRect().top + window.scrollY, behavior: "instant" });
    return section.querySelector("[data-plate]")!.getBoundingClientRect().top / window.innerHeight;
  }, id);
}

test("every control is at least 44 × 44 px (§L.5)", async ({ page }) => {
  for (const path of [ENGINE_URL, "/quick"]) {
    await page.goto(path);
    const small = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>("a, button, summary, input, select, [role=button]")]
        .filter((el) => {
          const r = el.getBoundingClientRect();
          // Hidden, or the visually hidden skip link (it grows to full size when focused).
          if (r.width === 0 || getComputedStyle(el).visibility === "hidden" || el.closest("[hidden]")) return false;
          if (el.classList.contains("sr-only")) return false;
          return r.width < 44 || r.height < 44;
        })
        .map((el) => `${(el.getAttribute("aria-label") ?? el.textContent ?? "").trim()}`),
    );
    expect(small, path).toEqual([]);
  }
});

test("no horizontal overflow at 360 px", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 });
  for (const path of [ENGINE_URL, "/quick"]) {
    await page.goto(path);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, path).toBeLessThanOrEqual(0);
  }
});

test("portrait: each section opens a window onto its scene, the plate rising from the sheet line (§L.4)", async ({ page }) => {
  await openUniverse(page);
  for (const id of ["education", "projects", "contact"]) {
    expect(await plateTopAtSection(page, id), id).toBeCloseTo(SHEET.topShare, 1);
  }
});

test("portrait without a 3D view keeps the plain layout: no windows onto an empty sky", async ({ page }) => {
  await page.goto("/"); // Software GL is refused without ?gl=any: the engine reports "unsupported".
  await expect(page.locator("[data-engine-status]")).toHaveAttribute("data-engine-status", "unsupported");
  await expect.poll(() => plateTopAtSection(page, "education")).toBeLessThan(0.3);
});

test.describe("focus mode as a bottom sheet", () => {
  test.use({ reducedMotion: "reduce" });

  test("the focused record moves to the sheet line, the rest of the plate steps aside, and Esc restores it", async ({ page }) => {
    await openUniverse(page);
    const target = focusTargets.find((t) => t.recordId === "annvaya")!;
    const article = page.locator(`#${target.articleId}`);
    await article.getByRole("button", { name: `Focus on ${target.label}` }).click();
    await expect.poll(() => page.evaluate(() => window.__portfolioEngine!.snapshot().focus.blend)).toBe(1);

    await expect
      .poll(() => article.evaluate((el) => el.getBoundingClientRect().top / window.innerHeight))
      .toBeCloseTo(SHEET.topShare, 1);
    await expect(article).toBeVisible();
    await expect(page.getByRole("heading", { level: 2, name: "Projects" })).toBeHidden();

    await page.keyboard.press("Escape");
    await expect(page.getByRole("heading", { level: 2, name: "Projects" })).toBeVisible();
    await expect(page.locator("[data-focused]")).toHaveCount(0);
  });

  test("reading down through a long record keeps it focused", async ({ page }) => {
    await openUniverse(page);
    const target = focusTargets.find((t) => t.recordId === "megabot")!;
    await page.locator(`#${target.articleId}`).getByRole("button", { name: `Focus on ${target.label}` }).click();
    await expect.poll(() => page.evaluate(() => window.__portfolioEngine!.snapshot().focus.id)).toBe(target.id);
    // Scroll so the article's bottom reaches the screen's bottom: further than the 15 % that releases focus.
    await page.evaluate((id) => {
      const rect = document.getElementById(id)!.getBoundingClientRect();
      window.scrollBy({ top: Math.max(0, rect.bottom - window.innerHeight), behavior: "instant" });
    }, target.articleId);
    await page.waitForTimeout(300);
    expect(await page.evaluate(() => window.__portfolioEngine!.snapshot().focus.id)).toBe(target.id);
  });
});

test("rotating keeps the reader in the same place", async ({ page }) => {
  await openUniverse(page);
  const where = () =>
    page.evaluate(() => {
      const el = document.getElementById("experience")!;
      const r = el.getBoundingClientRect();
      return -r.top / r.height;
    });
  await page.evaluate(() => {
    const el = document.getElementById("experience")!;
    const r = el.getBoundingClientRect();
    window.scrollTo({ top: r.top + window.scrollY + r.height * 0.4, behavior: "instant" });
  });
  await page.waitForTimeout(300);
  const before = await where();
  const { width, height } = page.viewportSize()!;
  await page.setViewportSize({ width: height, height: width });
  await expect.poll(where, { timeout: 5000 }).toBeCloseTo(before, 1);
  await page.setViewportSize({ width, height });
  await expect.poll(where, { timeout: 5000 }).toBeCloseTo(before, 1);
});
