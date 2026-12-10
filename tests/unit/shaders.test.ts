import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

/**
 * GLSL `pow(x, y)` is undefined for x < 0, and many GPUs return NaN. On the screen a NaN pixel is invisible, but the
 * High tier renders into a half-float buffer and its bloom blur spreads one NaN over the whole frame (Phase 9:
 * Experience, Projects and Beyond went black). Interpolated varyings (MSAA samples outside a triangle) and rounding
 * (`1.0 - abs(dot(...))` at -1e-7) both reach just below zero, so every base must be guarded.
 */
const SHADER_DIR = fileURLToPath(new URL("../../shaders/", import.meta.url));
const GUARDS = ["max(", "clamp(", "abs(", "exp("];

/** First argument of each `pow(` call, with balanced parentheses. */
function powBases(source: string): string[] {
  const bases: string[] = [];
  for (let i = source.indexOf("pow("); i !== -1; i = source.indexOf("pow(", i + 4)) {
    let depth = 0;
    let j = i + 4;
    for (; j < source.length; j++) {
      const c = source[j];
      if (c === "(") depth++;
      else if (c === ")") depth--;
      else if (c === "," && depth === 0) break;
    }
    bases.push(source.slice(i + 4, j).trim());
  }
  return bases;
}

describe("shader sources", () => {
  const files = readdirSync(SHADER_DIR).filter((f) => f.endsWith(".ts"));

  it("finds the shaders", () => {
    expect(files.length).toBeGreaterThan(5);
    expect(powBases("pow(max(a, 0.0), 2.0) + pow(b, 3.0)")).toEqual(["max(a, 0.0)", "b"]);
  });

  it.each(files)("%s guards every pow() base against negatives", (file) => {
    const unguarded = powBases(readFileSync(SHADER_DIR + file, "utf8")).filter(
      (base) => !GUARDS.some((g) => base.startsWith(g) && base.endsWith(")")),
    );
    expect(unguarded).toEqual([]);
  });
});
