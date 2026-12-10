import type { Vec3 } from "@/types/content";
import type { Rgb } from "@/lib/utils/color";
import { createRng, range } from "./random";

/**
 * Orbits for moons, satellites and pods (docs/BLUEPRINT.md §F.2: one instanced draw call per region, positions
 * computed on the GPU). `orbitPoint` is the CPU mirror of the satellite vertex shader (shaders/bodies.ts), used by tests
 * and by `orbitSegments` to draw the matching orbit paths. Pure throughout.
 *
 * An orbit is a circle of `radius` in its local XZ plane, centred `offset` along local X (so a family of orbits can
 * share one point, see Smart MCQ), tilted about X by `inclination` (positive lifts the +z side towards +y, i.e. a
 * rotation by −inclination), then turned by `node` about Y, then moved to `center`.
 */
export interface OrbitSpec {
  center: Vec3;
  radius: number;
  /** Radians per second; negative runs the other way. */
  speed: number;
  phase: number;
  inclination: number;
  node: number;
  /** Circle centre along local X before rotation. 0 = centred on `center`. */
  offset?: number;
  /** Body radius in scene units. */
  size: number;
  /** Linear RGB. */
  color: Rgb;
  /** Self-lit (stars, beacons) rather than lit by the key light. */
  emissive?: boolean;
}

export interface PackedOrbits {
  count: number;
  /** radius, speed, phase, size */
  orbit: Float32Array;
  /** inclination, node, offset, emissive (0/1) */
  tilt: Float32Array;
  center: Float32Array;
  color: Float32Array;
}

export function packOrbits(specs: readonly OrbitSpec[]): PackedOrbits {
  const count = specs.length;
  const orbit = new Float32Array(count * 4);
  const tilt = new Float32Array(count * 4);
  const center = new Float32Array(count * 3);
  const color = new Float32Array(count * 3);
  specs.forEach((s, i) => {
    orbit.set([s.radius, s.speed, s.phase, s.size], i * 4);
    tilt.set([s.inclination, s.node, s.offset ?? 0, s.emissive ? 1 : 0], i * 4);
    center.set(s.center, i * 3);
    color.set(s.color, i * 3);
  });
  return { count, orbit, tilt, center, color };
}

type OrbitShape = Pick<OrbitSpec, "center" | "radius" | "inclination" | "node" | "offset">;

/** Point on the orbit at angle `theta` (radians). Mirrors the satellite vertex shader. */
export function orbitPointAt(spec: OrbitShape, theta: number): Vec3 {
  const x0 = Math.cos(theta) * spec.radius + (spec.offset ?? 0);
  const z0 = Math.sin(theta) * spec.radius;
  // Rotate about X by inclination (y0 = 0).
  const ci = Math.cos(spec.inclination);
  const si = Math.sin(spec.inclination);
  const y1 = z0 * si;
  const z1 = z0 * ci;
  // Then about Y by node.
  const cn = Math.cos(spec.node);
  const sn = Math.sin(spec.node);
  const x2 = x0 * cn + z1 * sn;
  const z2 = -x0 * sn + z1 * cn;
  return [spec.center[0] + x2, spec.center[1] + y1, spec.center[2] + z2];
}

/** Position at time `t` seconds. */
export function orbitPoint(spec: OrbitSpec, t: number): Vec3 {
  return orbitPointAt(spec, spec.phase + spec.speed * t);
}

/**
 * Line-segment pairs tracing orbits (one `LineSegments` draw call for any number of them). `dash` keeps every
 * other segment, for paths that are planned rather than travelled (the IIT Madras BSc level, §B Scene 3).
 */
export function orbitSegments(shapes: readonly OrbitShape[], segments = 96, dash = false): Float32Array {
  const step = dash ? 2 : 1;
  const perOrbit = Math.ceil(segments / step);
  const out = new Float32Array(shapes.length * perOrbit * 6);
  let o = 0;
  for (const shape of shapes) {
    for (let k = 0; k < segments; k += step) {
      const a = orbitPointAt(shape, (k / segments) * Math.PI * 2);
      const b = orbitPointAt(shape, ((k + 1) / segments) * Math.PI * 2);
      out.set(a, o);
      out.set(b, o + 3);
      o += 6;
    }
  }
  return out.subarray(0, o);
}

export interface BandParams {
  center: Vec3;
  /** Number of bodies per band, innermost first. */
  perBand: readonly number[];
  innerRadius: number;
  bandGap: number;
  size: readonly [min: number, max: number];
  /** Base angular speed at the inner band (radians per second); outer bands slow as r^-1.5. */
  speed: number;
  /** Largest tilt of a band out of the common plane, radians. */
  maxInclination: number;
  color: Rgb;
}

/** Satellites spread over concentric bands (Annvaya's user stories in their epics, §B Scene 5). */
export function bandedOrbits(seed: number, p: BandParams): OrbitSpec[] {
  const rng = createRng(seed);
  const specs: OrbitSpec[] = [];
  p.perBand.forEach((n, band) => {
    const radius = p.innerRadius + band * p.bandGap;
    const inclination = range(rng, -p.maxInclination, p.maxInclination);
    const node = rng() * Math.PI * 2;
    const speed = p.speed * (p.innerRadius / radius) ** 1.5;
    const start = rng() * Math.PI * 2;
    for (let k = 0; k < n; k++) {
      specs.push({
        center: p.center,
        radius,
        speed,
        phase: start + (k / n) * Math.PI * 2,
        inclination,
        node,
        size: range(rng, p.size[0], p.size[1]),
        color: p.color,
      });
    }
  });
  return specs;
}
