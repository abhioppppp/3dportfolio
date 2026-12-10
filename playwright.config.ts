import { defineConfig, devices } from "@playwright/test";

/**
 * E2E runs on its own port so it never reuses a dev or preview server left on 3000 (that would test a stale build).
 * Reduced motion and no-WebGL are covered inside the specs (emulateMedia, a getContext stub), not as projects.
 */
const PORT = Number(process.env.E2E_PORT ?? 3210);
const BASE_URL = `http://localhost:${PORT}`;

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: "list",
  use: {
    baseURL: BASE_URL,
    trace: "on-first-retry",
  },
  projects: [
    { name: "desktop-chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile-chromium", use: { ...devices["Pixel 7"] } },
    // Autoplay rules differ by engine (§I.1, Phase 8): the sound spec also runs in Firefox. Not WebKit: Playwright's
    // Windows WebKit has no Web Audio at all, so Safari is checked on a real Mac or iPhone.
    { name: "desktop-firefox", use: { ...devices["Desktop Firefox"] }, testMatch: /audio\.spec\.ts/ },
  ],
  webServer: {
    // CI builds once before the suite (E2E_SKIP_BUILD); locally the suite builds for itself so it never tests stale code.
    command: process.env.E2E_SKIP_BUILD ? `npm run start -- -p ${PORT}` : `npm run build && npm run start -- -p ${PORT}`,
    url: BASE_URL,
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
    // GitHub details come from the committed snapshot, so e2e never depends on GitHub being reachable.
    env: { GITHUB_FETCH: "off" },
  },
});
