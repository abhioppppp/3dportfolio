import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { colors, stellar, tokens } from "@/config/tokens";
import { kebab, renderTokensCss } from "@/lib/tokens/renderCss";

const cssPath = fileURLToPath(new URL("../../styles/tokens.css", import.meta.url));

/** WCAG relative luminance contrast ratio. */
function contrast(a: string, b: string): number {
  const lum = (hex: string) => {
    const [r, g, bl] = [1, 3, 5].map((i) => {
      const c = parseInt(hex.slice(i, i + 2), 16) / 255;
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    }) as [number, number, number];
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
}

describe("design tokens", () => {
  it("styles/tokens.css is up to date (run `npm run tokens` if this fails)", () => {
    const committed = readFileSync(cssPath, "utf8").replace(/\r\n/g, "\n");
    expect(committed).toBe(renderTokensCss(tokens));
  });

  it("uses lowercase 6-digit hex colours", () => {
    for (const hex of [...Object.values(colors), ...Object.values(stellar)]) {
      expect(hex).toMatch(/^#[0-9a-f]{6}$/);
    }
  });

  it("meets WCAG AA for text on the void background", () => {
    expect(contrast(colors.starlight, colors.void)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(colors.dust, colors.void)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(colors.corona, colors.void)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(colors.blueGiant, colors.void)).toBeGreaterThanOrEqual(3);
    expect(contrast(colors.flare, colors.void)).toBeGreaterThanOrEqual(4.5);
  });

  it("kebab-cases token names", () => {
    expect(kebab("blueGiant")).toBe("blue-giant");
    expect(kebab("regionFade")).toBe("region-fade");
  });
});
