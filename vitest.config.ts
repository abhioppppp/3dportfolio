import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

// Windows: started from a working directory with a lowercase drive letter (VS Code and Git Bash open the project as
// "d:\…"), Vitest loads its own module twice under two file URLs and every file fails with "Cannot read properties of
// undefined (reading 'config')" before a test runs. Workers inherit the main process's directory, so normalise it here.
const cwd = process.cwd();
if (process.platform === "win32" && /^[a-z]:/.test(cwd)) process.chdir(cwd.charAt(0).toUpperCase() + cwd.slice(1));

export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL("./", import.meta.url)) },
  },
  test: {
    environment: "node",
    projects: [
      // `npm test` and CI: always green unless something is broken.
      { extends: true, test: { name: "unit", include: ["tests/unit/**/*.test.{ts,tsx}"] } },
      // `npm run launch:check`: fails while anything the owner must supply before launch is missing (Phase 10).
      { extends: true, test: { name: "launch", include: ["tests/launch/**/*.test.ts"] } },
    ],
  },
});
