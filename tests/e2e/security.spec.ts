import { expect, test, type Page } from "@playwright/test";

/**
 * Phase 10 (docs/BLUEPRINT.md §M.8): every response carries the security headers, and nothing the site does breaks
 * its own Content-Security-Policy: the 3D view, sound and the ending all run under it with no violation.
 */

declare global {
  interface Window {
    __cspViolations: string[];
  }
}

async function watchViolations(page: Page) {
  await page.addInitScript(() => {
    window.__cspViolations = [];
    document.addEventListener("securitypolicyviolation", (e) =>
      window.__cspViolations.push(`${e.violatedDirective} ${e.blockedURI}`),
    );
  });
}

for (const path of ["/", "/quick", "/resume/Abhinav-Anand-Resume.pdf", "/does-not-exist"]) {
  test(`${path} carries the security headers`, async ({ request }) => {
    const res = await request.get(path);
    const h = res.headers();
    expect(h["content-security-policy"]).toContain("frame-ancestors 'none'");
    expect(h["x-content-type-options"]).toBe("nosniff");
    expect(h["referrer-policy"]).toBe("strict-origin-when-cross-origin");
    expect(h["permissions-policy"]).toContain("camera=()");
    expect(h["x-powered-by"]).toBeUndefined();
  });
}

test("the resume revalidates instead of being cached for a year", async ({ request }) => {
  const res = await request.get("/resume/Abhinav-Anand-Resume.pdf");
  expect(res.headers()["cache-control"]).toBe("public, max-age=0, must-revalidate");
});

test("the 3D view, sound and the ending run without a CSP violation", async ({ page, browserName, isMobile }) => {
  test.skip(browserName !== "chromium" || isMobile, "software GL in desktop Chromium only");
  await watchViolations(page);
  await page.goto("/?gl=any&debug=1");
  await expect(page.locator("[data-engine-status]")).toHaveAttribute("data-engine-status", "ready", {
    timeout: 20_000,
  });
  // A first click starts sound (and loads its engine chunk).
  await page.locator("#arrival p").first().click();
  await expect.poll(() => page.evaluate(() => window.__portfolioAudio?.snapshot().context ?? null)).toBe("running");
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await expect.poll(() => page.evaluate(() => window.__portfolioEngine!.snapshot().ending), { timeout: 10_000 }).toBe(1);
  expect(await page.evaluate(() => window.__cspViolations)).toEqual([]);
});

test("Quick View runs without a CSP violation", async ({ page }) => {
  await watchViolations(page);
  await page.goto("/quick");
  await expect(page.locator("h1")).toBeVisible();
  await page.waitForLoadState("networkidle");
  expect(await page.evaluate(() => window.__cspViolations)).toEqual([]);
});
