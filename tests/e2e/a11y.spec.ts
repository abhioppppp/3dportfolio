import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

/**
 * Phase 3 accessibility checks (docs/BLUEPRINT.md §M.4). Headless Chromium has no GPU, so `/` without `?gl=any`
 * is the no-WebGL experience; `?gl=any` lets SwiftShader draw the canvas for the "normal" runs.
 */
const WCAG_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

async function expectNoViolations(page: Page) {
  const { violations } = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
  expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
}

const MODES = [
  { name: "with the 3D view", url: "/?gl=any", reduced: false },
  { name: "with reduced motion", url: "/?gl=any", reduced: true },
  { name: "without WebGL", url: "/", reduced: false },
] as const;

for (const mode of MODES) {
  test(`home has no WCAG violations ${mode.name}`, async ({ page }) => {
    if (mode.reduced) await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(mode.url);
    await expect(page.locator("[data-engine-status]")).not.toHaveAttribute("data-engine-status", "checking");
    await expectNoViolations(page);
  });
}

test("quick view has no WCAG violations", async ({ page }) => {
  await page.goto("/quick");
  await expectNoViolations(page);
});

test("the first Tab reaches Quick view and the second Skip to content", async ({ page, browserName }) => {
  test.skip(browserName !== "chromium");
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(page.locator(":focus")).toHaveText("Quick view");
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: "Skip to content" });
  await expect(skip).toBeFocused();
  await expect(skip).toBeInViewport();
  await page.keyboard.press("Enter");
  await expect(page.locator("main")).toBeFocused();
});

test("quick view offers the 3D view first, then the skip link", async ({ page }) => {
  await page.goto("/quick");
  await page.keyboard.press("Tab");
  await expect(page.locator(":focus")).toHaveText("3D view");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
});

test("one h1 per page, and one h2 per scene on the home page", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("h1")).toHaveCount(1);
  for (const id of ["education", "experience", "projects", "skills", "contact"]) {
    await expect(page.locator(`#${id} h2`)).toHaveCount(1);
  }
  await page.goto("/quick");
  await expect(page.locator("h1")).toHaveCount(1);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Abhinav Anand");
});

test("the canvas stays hidden from assistive technology", async ({ page }) => {
  await page.goto("/?gl=any");
  await expect(page.locator("[data-engine-status]")).toHaveAttribute("aria-hidden", "true");
  await expect(page.locator("[data-engine-status] :is(a, button, [tabindex])")).toHaveCount(0);
});
