import type { Vec3 } from "@/types/content";
import type { Rgb } from "@/lib/utils/color";
import { createRng, range, type Rng } from "./random";

/**
 * Spiral galaxy point cloud (docs/BLUEPRINT.md §F.2, `particles-gpu` patterns). Pure: the same seed and parameters
 * always give the same arrays. Points lie in the galaxy's local XZ plane around the origin; the caller positions and
 * tilts the cloud. `armAngle` is exported so planets can be placed exactly on the arms the points form.
 */
export interface GalaxyParams {
  count: number;
  radius: number;
  arms: number;
  /** Arm winding, radians per unit of radius. */
  spin: number;
  /** Scatter around the arm centre line, as a share of the distance from the core. */
  randomness: number;
  /** Higher → points hug the arm centre line more tightly. */
  randomnessPower: number;
  /** Vertical spread as a share of the radius. */
  thickness: number;
  /** Share of points in the spherical central bulge. */
  coreFraction: number;
  /** Size range in scene units, before the brightness power law. */
  size: readonly [min: number, max: number];
  /** Linear RGB at the core and at the rim. */
  coreColor: Rgb;
  edgeColor: Rgb;
  /**
   * Multiplies every colour (default 1). Points blend additively, so callers scale it down as `count` grows to keep
   * one look across quality tiers.
   */
  exposure?: number;
}

export interface Galaxy {
  count: number;
  /** xyz per point, local to the galaxy. */
  positions: Float32Array;
  /** Linear RGB per point, pre-scaled by brightness. */
  colors: Float32Array;
  sizes: Float32Array;
}

const TAU = Math.PI * 2;

/** Angle of an arm's centre line at distance `r` from the core. */
export function armAngle(params: Pick<GalaxyParams, "arms" | "spin">, arm: number, r: number): number {
  return (arm / params.arms) * TAU + r * params.spin;
}

/** A point on an arm's centre line, in the galaxy's local plane (y = 0). */
export function armPoint(params: Pick<GalaxyParams, "arms" | "spin">, arm: number, r: number): Vec3 {
  const a = armAngle(params, arm, r);
  return [Math.cos(a) * r, 0, Math.sin(a) * r];
}

/** Symmetric scatter with a power law: most values near 0, a few out to ±1. */
function scatter(rng: Rng, power: number): number {
  return rng() ** power * (rng() < 0.5 ? -1 : 1);
}

export function generateGalaxy(seed: number, params: GalaxyParams): Galaxy {
  const { count, radius, randomness, randomnessPower, thickness, coreFraction, size, coreColor, edgeColor } = params;
  if (!Number.isInteger(count) || count < 0) throw new Error(`count must be a non-negative integer, got ${count}`);
  if (!(radius > 0) || !(params.arms >= 1)) throw new Error("need radius > 0 and at least one arm");

  const rng = createRng(seed);
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const bulgeRadius = radius * 0.16;
  const exposure = params.exposure ?? 1;
  /** Bulge points are packed densely: dimmer each, so the core glows instead of clipping to white. */
  const BULGE_BRIGHTNESS = 0.4;

  for (let i = 0; i < count; i++) {
    let x: number;
    let y: number;
    let z: number;
    let r: number;
    let level = exposure;
    if (rng() < coreFraction) {
      level *= BULGE_BRIGHTNESS;
      // Bulge: a dense, slightly flattened ball whose density falls off from the centre.
      r = bulgeRadius * rng() ** 1.6;
      const u = range(rng, -1, 1);
      const phi = rng() * TAU;
      const s = Math.sqrt(1 - u * u);
      x = s * Math.cos(phi) * r;
      y = u * r * 0.55;
      z = s * Math.sin(phi) * r;
    } else {
      // Arms: density falls off with distance; scatter grows with it, so the rim frays.
      r = radius * (0.08 + 0.92 * rng() ** 1.35);
      const a = armAngle(params, i % params.arms, r);
      const spread = randomness * r;
      x = Math.cos(a) * r + scatter(rng, randomnessPower) * spread;
      z = Math.sin(a) * r + scatter(rng, randomnessPower) * spread;
      y = scatter(rng, randomnessPower) * thickness * radius * (1 - (r / radius) * 0.6);
    }
    positions[i * 3] = x;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = z;

    const t = Math.min(1, Math.hypot(x, z) / radius);
    const sizeT = rng() ** 5;
    sizes[i] = size[0] + (size[1] - size[0]) * sizeT;
    // Brighter towards the core and for the rare large points; dimmer, cooler rim.
    const brightness = (0.35 + 0.65 * Math.sqrt(sizeT)) * (1 - 0.55 * t) * level;
    colors[i * 3] = (coreColor[0] + (edgeColor[0] - coreColor[0]) * t) * brightness;
    colors[i * 3 + 1] = (coreColor[1] + (edgeColor[1] - coreColor[1]) * t) * brightness;
    colors[i * 3 + 2] = (coreColor[2] + (edgeColor[2] - coreColor[2]) * t) * brightness;
  }

  return { count, positions, colors, sizes };
}
