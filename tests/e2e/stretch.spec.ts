import { expect, test } from "@playwright/test";
import { originMarkers, scenes } from "@/data";

/**
 * Phase 7 (docs/BLUEPRINT.md §Q): the stretch scenes' DOM controls. About's highlights and Achievements' pointers jump
 * to their scenes; the string buttons in Beyond act on the 3D view only, so they show only while it runs.
 */
const navLabel = (id: string) => scenes.find((s) => s.id === id)!.navLabel;

test("About's highlights each jump to their scene and focus its heading", async ({ page }) => {
  await page.goto("/");
  const links = page.locator("#origin [data-marker]");
  await expect(links).toHaveCount(originMarkers.length);
  for (const [i, marker] of originMarkers.entries()) {
    // The hidden ", in …" is its own element, so browsers may put a space before the comma.
    await expect(links.nth(i)).toHaveAccessibleName(`${marker.label} , in ${navLabel(marker.targetSceneId)}`);
  }
  const last = originMarkers.at(-1)!;
  await links.last().click();
  await expect(page.locator(`#${last.targetSceneId}-heading`)).toBeFocused();
});

test("Achievements points to Education and Experience instead of repeating them", async ({ page }) => {
  await page.goto("/");
  const section = page.locator("#achievements");
  await section.getByRole("link", { name: "Go to Experience" }).click();
  await expect(page.locator("#experience-heading")).toBeFocused();
  await page.goto("/");
  await section.getByRole("link", { name: "Go to Education" }).click();
  await expect(page.locator("#education-heading")).toBeFocused();
});

test("the string buttons are hidden without the 3D view", async ({ page }) => {
  await page.goto("/"); // Software GL is refused without ?gl=any: the engine reports "unsupported".
  await expect(page.locator("[data-engine-status]")).toHaveAttribute("data-engine-status", "unsupported");
  await expect(page.locator("[data-pluck]").first()).toBeHidden();
});

test("with the 3D view, the string buttons show, pluck, and light their string", async ({ page, isMobile }) => {
  test.skip(isMobile, "one run is enough");
  await page.goto("/?gl=any&debug=1");
  await expect(page.locator("[data-engine-status]")).toHaveAttribute("data-engine-status", "ready", { timeout: 20_000 });
  const group = page.getByRole("group", { name: "Pluck a string" });
  await expect(group.getByRole("button")).toHaveCount(4);
  const g = group.getByRole("button", { name: "Pluck the G string" });
  // Focus before the region has loaded: the highlight still arrives once it mounts.
  await g.focus();
  await expect
    .poll(() => page.evaluate(() => window.__portfolioEngine!.snapshot().regions.beyond), { timeout: 20_000 })
    .toBe(1);
  // Focus highlights the matching string (the marker store reflects it back onto the button).
  await expect(g).toHaveAttribute("data-active", "");
  await g.press("Enter");
  await g.blur();
  await expect(g).not.toHaveAttribute("data-active", "");
});
