import { expect, test } from "@playwright/test";

/** Quick View (§M.1) and the plain resources around it. */

test("quick view loads no three.js, GSAP or Lenis code", async ({ page }) => {
  const scripts: Promise<string>[] = [];
  page.on("response", (r) => {
    if (r.request().resourceType() === "script") scripts.push(r.text());
  });
  await page.goto("/quick", { waitUntil: "networkidle" });
  const bodies = await Promise.all(scripts);
  expect(bodies.length).toBeGreaterThan(0);
  for (const marker of ["WebGLRenderer", "ScrollTrigger", "lenis"]) {
    expect(bodies.some((b) => b.includes(marker)), marker).toBe(false);
  }
  await expect(page.locator("canvas")).toHaveCount(0);
});

test("quick view shows every section, including Quick-View-only content", async ({ page }) => {
  await page.goto("/quick");
  for (const name of [
    "Experience",
    "Projects",
    "Skills",
    "Education",
    "Leadership and achievements",
    "Beyond technology",
    "Contact",
  ]) {
    await expect(page.getByRole("heading", { level: 2, name, exact: true })).toBeVisible();
  }
  await expect(page.getByText("Class XII")).toBeVisible();
  await expect(page.getByText(/problems solved on/)).toContainText("as of 9 Dec 2026");
});

test("every GitHub detail on either page carries its date (§H.3)", async ({ page }) => {
  for (const path of ["/quick", "/"]) {
    await page.goto(path);
    for (const block of await page.locator("[data-repo], [data-repo-list]").all()) {
      await expect(block).toContainText(/Repository details as of \d{1,2} [A-Z][a-z]{2} \d{4}\./);
    }
  }
});

test("the resume download is served as a PDF", async ({ request }) => {
  const res = await request.get("/resume/Abhinav-Anand-Resume.pdf");
  expect(res.status()).toBe(200);
  expect(res.headers()["content-type"]).toContain("application/pdf");
});

test("robots allows crawling and names no sitemap until the domain is known", async ({ request }) => {
  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toContain("Allow: /");
  expect(robots).not.toContain("Sitemap:");
});

test("the home page carries ProfilePage JSON-LD", async ({ page }) => {
  await page.goto("/");
  const ld = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent()) ?? "{}");
  expect(ld["@type"]).toBe("ProfilePage");
  expect(ld.mainEntity.name).toBe("Abhinav Anand");
});

test("unknown addresses get a plain page with a way out", async ({ page }) => {
  const res = await page.goto("/no-such-page");
  expect(res?.status()).toBe(404);
  await expect(page.getByRole("link", { name: "Open the quick view" })).toBeVisible();
});
