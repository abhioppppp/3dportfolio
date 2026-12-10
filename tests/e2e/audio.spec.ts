import { expect, test, type Page } from "@playwright/test";
import { SETTINGS_STORAGE_KEY } from "@/stores/settings";
import { focusTargets } from "@/lib/world/layout";

/**
 * Phase 8 (docs/BLUEPRINT.md §I, §Q): sound, on by default since 2026-12-10 and started by the visitor's first gesture.
 * Runs in Chromium and Firefox (playwright.config.ts). Every AudioContext the page creates is counted, so "no audio
 * before a gesture" is checked directly.
 */

declare global {
  interface Window {
    __contexts: AudioContext[];
  }
}

async function countContexts(page: Page) {
  await page.addInitScript(() => {
    window.__contexts = [];
    const Native = window.AudioContext;
    if (!Native) return;
    window.AudioContext = class extends Native {
      constructor(options?: AudioContextOptions) {
        super(options);
        window.__contexts.push(this);
      }
    };
  });
}

const contexts = (page: Page) => page.evaluate(() => window.__contexts.length);
const audio = (page: Page) => page.evaluate(() => window.__portfolioAudio?.snapshot() ?? null);
const soundButton = (page: Page) => page.getByRole("button", { name: "Sound", exact: true });
const HINT = "Sound starts on your first click";

const running = (page: Page) =>
  expect.poll(async () => (await audio(page))?.context, { timeout: 10_000 }).toBe("running");

/** Sound is on by default: any first click on the page starts it. */
async function startSound(page: Page) {
  await expect(soundButton(page)).toHaveAttribute("aria-pressed", "true");
  await page.locator("#arrival p").first().click();
  await running(page);
}

async function turnOn(page: Page) {
  await soundButton(page).click();
  await expect(soundButton(page)).toHaveAttribute("aria-pressed", "true");
  await running(page);
}

const saveSettings = (page: Page, audioEnabled: boolean, version: number) =>
  page.addInitScript(
    ([key, state, v]) => localStorage.setItem(key, JSON.stringify({ state, version: v })),
    [SETTINGS_STORAGE_KEY, { audioEnabled }, version] as const,
  );

test.beforeEach(async ({ page }) => {
  await countContexts(page);
});

test("sound is on by default but nothing exists until the first click, which starts it", async ({ page }) => {
  await page.goto("/?debug=1");
  await expect(soundButton(page)).toHaveAttribute("aria-pressed", "true");
  const hint = page.getByText(HINT);
  await expect(hint).toBeVisible();
  await expect(soundButton(page)).toHaveAccessibleDescription(HINT);
  // Scrolling is not a gesture browsers accept for audio, so nothing starts.
  await page.evaluate(() => window.scrollTo(0, document.getElementById("education")!.offsetTop));
  await page.waitForTimeout(1500);
  expect(await contexts(page)).toBe(0);
  expect(await audio(page)).toBeNull();

  await page.locator("#education p").first().click();
  await running(page);
  expect(await contexts(page)).toBe(1);
  expect(await audio(page)).toMatchObject({ enabled: true, mood: "cold" });
  await expect(hint).toBeHidden();
});

test("pressing Sound first turns it off without ever creating a context, and that choice is remembered", async ({
  page,
}) => {
  await page.goto("/?debug=1");
  await soundButton(page).click();
  await expect(soundButton(page)).toHaveAttribute("aria-pressed", "false");
  await expect(page.getByText(HINT)).toBeHidden();
  await page.locator("#arrival p").first().click();
  await page.waitForTimeout(500);
  expect(await contexts(page)).toBe(0);
  const saved = await page.evaluate((key) => JSON.parse(localStorage.getItem(key)!).state, SETTINGS_STORAGE_KEY);
  expect(saved.audioEnabled).toBe(false);

  await page.reload();
  await expect(soundButton(page)).toHaveAttribute("aria-pressed", "false");
  await page.locator("#arrival p").first().click();
  await page.waitForTimeout(500);
  expect(await contexts(page)).toBe(0);

  // On again: the press itself is the gesture.
  await turnOn(page);
  expect(await contexts(page)).toBe(1);
});

test("once playing, off fades out and suspends; on again resumes the same context", async ({ page }) => {
  await page.goto("/?debug=1");
  await startSound(page);
  await soundButton(page).click();
  await expect(soundButton(page)).toHaveAttribute("aria-pressed", "false");
  await expect.poll(async () => (await audio(page))?.context).toBe("suspended");
  await turnOn(page);
  expect(await contexts(page)).toBe(1);
});

test("settings saved while sound was off by default (v1) come back on", async ({ page }) => {
  await saveSettings(page, false, 1);
  await page.goto("/");
  await expect(soundButton(page)).toHaveAttribute("aria-pressed", "true");
});

test("a saved choice of off (v2) stays off, with no hint", async ({ page }) => {
  await saveSettings(page, false, 2);
  await page.goto("/");
  await expect(soundButton(page)).toHaveAttribute("aria-pressed", "false");
  await expect(page.getByText(HINT)).toBeHidden();
});

test("a hidden tab suspends sound and a returning one resumes it", async ({ page }) => {
  await page.goto("/?debug=1");
  await startSound(page);
  const setVisibility = (state: "hidden" | "visible") =>
    page.evaluate((s) => {
      Object.defineProperty(document, "visibilityState", { configurable: true, get: () => s });
      document.dispatchEvent(new Event("visibilitychange"));
    }, state);
  await setVisibility("hidden");
  await expect.poll(async () => (await audio(page))?.context).toBe("suspended");
  expect(await audio(page)).toMatchObject({ enabled: true, visible: false });
  await setVisibility("visible");
  await expect.poll(async () => (await audio(page))?.context).toBe("running");
});

for (const reduced of [false, true]) {
  test(`contact links transmit ${reduced ? "a plain tone under reduced motion" : "with a rising glide"}`, async ({
    page,
  }) => {
    if (reduced) await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/?debug=1");
    await startSound(page);
    await page.locator("#contact").getByRole("button", { name: "Copy email" }).click();
    // Scrolling to Contact also plays the arrival swell, except under reduced motion, where only the tone sounds.
    await expect
      .poll(async () => (await audio(page))?.played)
      .toEqual(reduced ? ["tone"] : expect.arrayContaining(["glide"]));
  });
}

test("without Web Audio there is no toggle and the page still works", async ({ page }) => {
  await page.addInitScript(() => {
    // @ts-expect-error: removing the API, as in a browser without it.
    delete window.AudioContext;
  });
  await page.goto("/");
  await expect(page.getByRole("button", { name: "Settings" })).toBeVisible();
  await expect(soundButton(page)).toHaveCount(0);
  await page.locator("#contact").getByRole("button", { name: "Copy email" }).click();
});

test("Quick View has no sound toggle and creates no AudioContext", async ({ page }) => {
  await page.goto("/quick");
  await expect(page.locator("h1")).toBeVisible();
  await expect(soundButton(page)).toHaveCount(0);
  await page.locator("h1").click();
  expect(await contexts(page)).toBe(0);
});

test("volume is set in Settings and remembered", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Settings" }).click();
  const slider = page.getByRole("slider", { name: /Sound volume/ });
  await expect(slider).toHaveValue("80");
  await slider.fill("40");
  await page.reload();
  await page.getByRole("button", { name: "Settings" }).click();
  await expect(page.getByRole("slider", { name: /Sound volume/ })).toHaveValue("40");
});

test.describe("with the 3D view", () => {
  test.skip(({ browserName, isMobile }) => browserName !== "chromium" || isMobile, "software GL in desktop Chromium only");

  test("focus selects and releases with tones, strings pluck, and Scene 8 warms the bed", async ({ page }) => {
    await page.goto("/?gl=any&debug=1");
    await expect(page.locator("[data-engine-status]")).toHaveAttribute("data-engine-status", "ready", {
      timeout: 20_000,
    });
    await startSound(page);

    const target = focusTargets.find((t) => t.sceneId === "education")!;
    await page.locator(`#${target.articleId}`).getByRole("button", { name: /^Focus on / }).click();
    await page.keyboard.press("Escape");
    await expect.poll(async () => (await audio(page))?.played).toEqual(expect.arrayContaining(["tone", "tone"]));

    const pluck = page.getByRole("button", { name: "Pluck the G string" });
    await pluck.scrollIntoViewIfNeeded();
    await expect.poll(async () => (await audio(page))?.mood, { timeout: 10_000 }).toBe("warm");
    await expect
      .poll(async () => {
        await pluck.click();
        return (await audio(page))?.played;
      }, { timeout: 20_000 })
      .toEqual(expect.arrayContaining(["pluck-g"]));
  });
});
