import { describe, expect, it } from "vitest";
import { stellar } from "@/config/tokens";
import { STARFIELD } from "@/config/world";
import { QUALITY_TIERS } from "@/config/quality";
import { GPU_BUDGETS } from "@/config/budgets";
import { createRng, weightedPick } from "@/lib/procedural/random";
import { generateStarfield, type StarfieldParams } from "@/lib/procedural/starfield";
import { hexToLinear } from "@/lib/utils/color";

const params: StarfieldParams = {
  count: 2000,
  innerRadius: 100,
  outerRadius: 400,
  center: [10, -5, 20],
  size: [1, 6],
  palette: stellar,
};

describe("createRng", () => {
  it("is deterministic per seed and stays in [0, 1)", () => {
    const a = createRng(42);
    const b = createRng(42);
    const c = createRng(43);
    const seqA = Array.from({ length: 1000 }, a);
    expect(Array.from({ length: 1000 }, b)).toEqual(seqA);
    expect(Array.from({ length: 1000 }, c)).not.toEqual(seqA);
    expect(seqA.every((x) => x >= 0 && x < 1)).toBe(true);
  });

  it("weightedPick follows the weights", () => {
    const rng = createRng(7);
    const counts = { a: 0, b: 0, c: 0 };
    for (let i = 0; i < 20_000; i++) counts[weightedPick(rng, { a: 1, b: 3, c: 0 })]++;
    expect(counts.c).toBe(0);
    expect(counts.b / counts.a).toBeGreaterThan(2.6);
    expect(counts.b / counts.a).toBeLessThan(3.4);
  });
});

describe("generateStarfield", () => {
  it("is pure: same seed and params give identical arrays", () => {
    const a = generateStarfield(1, params);
    const b = generateStarfield(1, params);
    expect(b.positions).toEqual(a.positions);
    expect(b.colors).toEqual(a.colors);
    expect(b.sizes).toEqual(a.sizes);
    expect(b.phases).toEqual(a.phases);
    expect(generateStarfield(2, params).positions).not.toEqual(a.positions);
  });

  it("returns typed arrays of the right length", () => {
    const f = generateStarfield(1, params);
    expect(f.count).toBe(2000);
    expect(f.positions).toBeInstanceOf(Float32Array);
    expect(f.positions.length).toBe(6000);
    expect(f.colors.length).toBe(6000);
    expect(f.sizes.length).toBe(2000);
    expect(f.phases.length).toBe(2000);
  });

  it("places every star inside the shell around the centre, with sizes and phases in range", () => {
    const f = generateStarfield(3, params);
    const [cx, cy, cz] = params.center!;
    for (let i = 0; i < f.count; i++) {
      const r = Math.hypot(f.positions[i * 3]! - cx, f.positions[i * 3 + 1]! - cy, f.positions[i * 3 + 2]! - cz);
      expect(r).toBeGreaterThanOrEqual(params.innerRadius - 1e-3);
      expect(r).toBeLessThanOrEqual(params.outerRadius + 1e-3);
      expect(f.sizes[i]).toBeGreaterThanOrEqual(1);
      expect(f.sizes[i]).toBeLessThanOrEqual(6);
      expect(f.phases[i]).toBeGreaterThanOrEqual(0);
      expect(f.phases[i]).toBeLessThan(Math.PI * 2);
    }
  });

  it("makes most stars small (power law), so the field reads as depth rather than spray", () => {
    const f = generateStarfield(4, params);
    const small = f.sizes.filter((s) => s < 2).length;
    expect(small / f.count).toBeGreaterThan(0.6);
  });

  it("colours every star from the stellar palette, scaled by brightness", () => {
    const f = generateStarfield(5, { ...params, count: 500 });
    const palette = Object.values(stellar).map(hexToLinear);
    for (let i = 0; i < f.count; i++) {
      const c = [f.colors[i * 3]!, f.colors[i * 3 + 1]!, f.colors[i * 3 + 2]!];
      // Same hue as one palette entry: c = k · p for some k in (0, 1].
      const match = palette.some((p) => {
        const k = c[0]! / p[0];
        return k > 0 && k <= 1 + 1e-6 && Math.abs(c[1]! - k * p[1]) < 1e-5 && Math.abs(c[2]! - k * p[2]) < 1e-5;
      });
      expect(match).toBe(true);
    }
  });

  it("handles zero stars and rejects bad radii", () => {
    expect(generateStarfield(1, { ...params, count: 0 }).positions.length).toBe(0);
    expect(() => generateStarfield(1, { ...params, innerRadius: 400, outerRadius: 100 })).toThrow();
    expect(() => generateStarfield(1, { ...params, count: 1.5 })).toThrow();
  });
});

describe("starfield configuration", () => {
  it("shell shares sum to 1", () => {
    expect(STARFIELD.shells.reduce((s, sh) => s + sh.share, 0)).toBeCloseTo(1, 6);
  });

  it("each tier's star count fits its point budget", () => {
    for (const tier of ["high", "medium", "low"] as const) {
      expect(QUALITY_TIERS[tier].starfieldPoints).toBeLessThanOrEqual(GPU_BUDGETS[tier].points);
    }
  });

  it("twinkle stays within 15 % (§K.5)", () => {
    expect(STARFIELD.twinkle).toBeLessThanOrEqual(0.15);
  });
});
