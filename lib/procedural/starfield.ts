import type { StellarClass, Vec3 } from "@/types/content";
import { hexToLinear } from "@/lib/utils/color";
import { createRng, range, weightedPick } from "./random";

/** Rough share of naked-eye stars by spectral class; O and B are rare but bright. */
export const DEFAULT_CLASS_WEIGHTS: Readonly<Record<StellarClass, number>> = {
  O: 0.01,
  B: 0.07,
  A: 0.14,
  F: 0.2,
  G: 0.22,
  K: 0.22,
  M: 0.14,
};

export interface StarfieldParams {
  count: number;
  innerRadius: number;
  outerRadius: number;
  center?: Vec3;
  /** Size range in scene units; a power law makes most stars small. */
  size: readonly [min: number, max: number];
  /** Higher → fewer bright stars. */
  sizePower?: number;
  /** Hex colour per spectral class (from design tokens). */
  palette: Readonly<Record<StellarClass, string>>;
  classWeights?: Readonly<Record<StellarClass, number>>;
  /** Share of stars squeezed into a tilted band, a density gradient instead of uniform spray (§K.5). */
  bandFraction?: number;
  /** Band half-thickness as a fraction of the direction vector (0 = flat, 1 = no squeeze). */
  bandThickness?: number;
  /** Band tilt around the view axis, radians. */
  bandTilt?: number;
}

export interface Starfield {
  count: number;
  /** xyz per star. */
  positions: Float32Array;
  /** Linear RGB per star, pre-scaled by brightness. */
  colors: Float32Array;
  /** Size per star in scene units. */
  sizes: Float32Array;
  /** Twinkle phase per star, [0, 2π). */
  phases: Float32Array;
}

const TAU = Math.PI * 2;
/** Faintest stars keep this share of their class colour. */
const MIN_BRIGHTNESS = 0.45;

/** Pure: the same seed and parameters always return the same arrays. */
export function generateStarfield(seed: number, params: StarfieldParams): Starfield {
  const {
    count,
    innerRadius,
    outerRadius,
    center = [0, 0, 0],
    size,
    sizePower = 4,
    palette,
    classWeights = DEFAULT_CLASS_WEIGHTS,
    bandFraction = 0.35,
    bandThickness = 0.18,
    bandTilt = 0.5,
  } = params;
  if (!Number.isInteger(count) || count < 0) throw new Error(`count must be a non-negative integer, got ${count}`);
  if (!(innerRadius >= 0 && outerRadius > innerRadius)) throw new Error("need 0 ≤ innerRadius < outerRadius");

  const rng = createRng(seed);
  const linear = Object.fromEntries(
    (Object.keys(palette) as StellarClass[]).map((k) => [k, hexToLinear(palette[k])]),
  ) as Record<StellarClass, [number, number, number]>;

  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const phases = new Float32Array(count);

  const inner3 = innerRadius ** 3;
  const outer3 = outerRadius ** 3;
  const cosT = Math.cos(bandTilt);
  const sinT = Math.sin(bandTilt);

  for (let i = 0; i < count; i++) {
    // Uniform direction on the sphere.
    let y = range(rng, -1, 1);
    const phi = rng() * TAU;
    const s = Math.sqrt(1 - y * y);
    let x = s * Math.cos(phi);
    let z = s * Math.sin(phi);
    if (rng() < bandFraction) {
      // Squeeze towards the band plane, renormalise, then tilt the band.
      y *= bandThickness;
      const len = Math.hypot(x, y, z);
      x /= len;
      y /= len;
      z /= len;
      const bx = x * cosT - y * sinT;
      y = x * sinT + y * cosT;
      x = bx;
    }
    // Uniform in shell volume.
    const r = Math.cbrt(inner3 + (outer3 - inner3) * rng());
    positions[i * 3] = center[0] + x * r;
    positions[i * 3 + 1] = center[1] + y * r;
    positions[i * 3 + 2] = center[2] + z * r;

    const t = rng() ** sizePower;
    sizes[i] = size[0] + (size[1] - size[0]) * t;

    const [cr, cg, cb] = linear[weightedPick(rng, classWeights)];
    const brightness = MIN_BRIGHTNESS + (1 - MIN_BRIGHTNESS) * Math.sqrt(t);
    colors[i * 3] = cr * brightness;
    colors[i * 3 + 1] = cg * brightness;
    colors[i * 3 + 2] = cb * brightness;

    phases[i] = rng() * TAU;
  }

  return { count, positions, colors, sizes, phases };
}
