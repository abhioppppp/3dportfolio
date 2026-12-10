import { expect, test } from "@playwright/test";

/** Scene navigation (§G.6, §L.5): jumps scroll to the section and move focus to its heading. */

test("a route map link jumps to the scene and focuses its heading", async ({ page, isMobile }) => {
  test.skip(isMobile, "the route map is the desktop navigation");
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "Scenes" });
  await nav.getByRole("link", { name: /Projects/ }).click();
  await expect(page.locator("#projects-heading")).toBeFocused();
  await expect(page.locator("#projects-heading")).toBeInViewport();
  await expect(page).toHaveURL(/#projects$/);
  await expect(nav.getByRole("link", { name: /Projects/ })).toHaveAttribute("aria-current", "location");
});

test("the scene bar's sheet jumps and closes, and next/previous move one scene", async ({ page, isMobile }) => {
  test.skip(!isMobile, "the scene bar is the small-screen navigation");
  await page.goto("/");
  const toggle = page.getByRole("button", { name: /show all scenes/ });
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  await page.getByRole("navigation", { name: "Scenes" }).getByRole("link", { name: /Skills/ }).click();
  await expect(page.locator("#skills-heading")).toBeFocused();
  await expect(toggle).toHaveAttribute("aria-expanded", "false");

  await page.getByRole("button", { name: "Next scene: Achievements" }).click();
  await expect(page.locator("#achievements-heading")).toBeFocused();
  await page.getByRole("button", { name: "Previous scene: Skills" }).click();
  await expect(page.locator("#skills-heading")).toBeFocused();
});

test("Enter the universe goes to About; Back to the start returns", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Enter the universe" }).click();
  await expect(page.locator("#origin-heading")).toBeFocused();
  await page.getByRole("link", { name: "Back to the start" }).click();
  await expect(page.locator("#arrival-heading")).toBeFocused();
});

test("Settings: reduced motion applies at once, and Off removes the 3D view", async ({ page, isMobile }) => {
  test.skip(isMobile, "one run is enough; the menu is the same on every width");
  await page.goto("/?gl=any");
  await expect(page.locator("canvas")).toHaveCount(1, { timeout: 20_000 });
  await page.getByRole("button", { name: "Settings" }).click();
  await page.getByRole("radio", { name: "Reduced" }).check();
  await expect(page.locator("html")).toHaveAttribute("data-motion", "reduce");
  await page.getByRole("radio", { name: /Off/ }).check();
  await expect(page.locator("[data-engine-status]")).toHaveAttribute("data-engine-status", "static");
  await expect(page.locator("canvas")).toHaveCount(0);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: "Settings" })).toBeFocused();
  // The choice persists across visits.
  await page.reload();
  await expect(page.locator("[data-engine-status]")).toHaveAttribute("data-engine-status", "static");
});

test("the system reduced-motion setting is honoured without Settings", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-motion", "reduce");
});
