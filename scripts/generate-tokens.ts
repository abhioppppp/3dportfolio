/**
 * Writes styles/tokens.css from config/tokens.ts. Run with `npm run tokens`.
 * Uses Node's built-in TypeScript type stripping (relative imports with .ts extensions, no aliases).
 */
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { tokens } from "../config/tokens.ts";
import { renderTokensCss } from "../lib/tokens/renderCss.ts";

const outFile = fileURLToPath(new URL("../styles/tokens.css", import.meta.url));
writeFileSync(outFile, renderTokensCss(tokens), "utf8");
console.log(`Wrote ${outFile}`);
