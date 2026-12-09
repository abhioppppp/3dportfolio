import { expect, test } from "@playwright/test";

test("home page renders the name as the only h1", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Abhinav Anand");
  await expect(page.locator("h1")).toHaveCount(1);
});
