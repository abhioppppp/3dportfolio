import type { Vec3 } from "@/types/content";
import { createRng, range } from "./random";

/** Pure generators for built structures and flows (docs/BLUEPRINT.md §B Scenes 4–5, §F.2). */

export interface LatticeParams {
  /** Modules to place (Sciera: 100+). */
  count: number;
  /** Lit core modules nearest the centre (Sciera: 4). */
  core: number;
  spacing: number;
  /** Ellipsoid half-extents in cells; cells inside it are candidates, nearest the centre first. */
  extent: Vec3;
  /** Modules with local x below this share of the x-extent belong to the older, dimmed section (the PHP side). */
  legacyBelow: number;
}

export interface Lattice {
  count: number;
  /** xyz per module, local to the lattice centre. */
  positions: Float32Array;
  /** Index list of the core modules. */
  core: number[];
  /** 1 for modules in the older section. */
  legacy: Uint8Array;
  /** Line-segment pairs between axis-adjacent modules (the struts). */
  struts: Float32Array;
}

/**
 * Sciera's modular lattice (§B Scene 4): grid cells inside an ellipsoid, ranked by distance from the centre plus a
 * little noise, so the outline is irregular but the core is solid. The core modules are the most central cells.
 */
export function generateLattice(seed: number, p: LatticeParams): Lattice {
  const rng = createRng(seed);
  const [ex, ey, ez] = p.extent;
  const cells: { x: number; y: number; z: number; rank: number }[] = [];
  for (let x = -Math.ceil(ex); x <= Math.ceil(ex); x++) {
    for (let y = -Math.ceil(ey); y <= Math.ceil(ey); y++) {
      for (let z = -Math.ceil(ez); z <= Math.ceil(ez); z++) {
        const d = (x / ex) ** 2 + (y / ey) ** 2 + (z / ez) ** 2;
        if (d <= 1) cells.push({ x, y, z, rank: d + rng() * 0.35 });
      }
    }
  }
  if (cells.length < p.count) throw new Error(`extent holds ${cells.length} cells, fewer than ${p.count}`);
  cells.sort((a, b) => a.rank - b.rank);
  const chosen = cells.slice(0, p.count);

  const positions = new Float32Array(p.count * 3);
  const legacy = new Uint8Array(p.count);
  const key = (x: number, y: number, z: number) => `${x},${y},${z}`;
  const index = new Map<string, number>();
  chosen.forEach((c, i) => {
    positions.set([c.x * p.spacing, c.y * p.spacing, c.z * p.spacing], i * 3);
    legacy[i] = c.x < p.legacyBelow * ex ? 1 : 0;
    index.set(key(c.x, c.y, c.z), i);
  });

  const core = chosen
    .map((c, i) => ({ i, d: c.x * c.x + c.y * c.y + c.z * c.z }))
    .sort((a, b) => a.d - b.d || a.i - b.i)
    .slice(0, p.core)
    .map((c) => c.i);

  const struts: number[] = [];
  chosen.forEach((c, i) => {
    for (const [dx, dy, dz] of [
      [1, 0, 0],
      [0, 1, 0],
      [0, 0, 1],
    ] as const) {
      const j = index.get(key(c.x + dx, c.y + dy, c.z + dz));
      if (j !== undefined) struts.push(...positions.subarray(i * 3, i * 3 + 3), ...positions.subarray(j * 3, j * 3 + 3));
    }
  });

  return { count: p.count, positions, core, legacy, struts: new Float32Array(struts) };
}

export interface StreamParams {
  count: number;
  /** Where particles start (one is picked per particle). */
  sources: readonly Vec3[];
  /** Where they all go. */
  sink: Vec3;
  /** Random offset added to each start point. */
  spread: number;
  /** Sideways bow of each path, as a share of its length. */
  bow: number;
  /** Seconds per trip, range. */
  period: readonly [min: number, max: number];
}

export interface Stream {
  count: number;
  start: Float32Array;
  control: Float32Array;
  end: Float32Array;
  /** phase in [0, 1), speed in trips per second */
  timing: Float32Array;
}

/**
 * Particles that flow from sources to a sink along quadratic Bézier paths, animated in the vertex shader
 * (shaders/points.ts). Megabot's inbound documents and Genworx's data streams (§B Scenes 4–5).
 */
export function generateStream(seed: number, p: StreamParams): Stream {
  const rng = createRng(seed);
  const start = new Float32Array(p.count * 3);
  const control = new Float32Array(p.count * 3);
  const end = new Float32Array(p.count * 3);
  const timing = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    const src = p.sources[i % p.sources.length]!;
    const s: Vec3 = [
      src[0] + range(rng, -1, 1) * p.spread,
      src[1] + range(rng, -1, 1) * p.spread,
      src[2] + range(rng, -1, 1) * p.spread,
    ];
    const len = Math.hypot(p.sink[0] - s[0], p.sink[1] - s[1], p.sink[2] - s[2]);
    const bow = p.bow * len;
    start.set(s, i * 3);
    control.set(
      [
        (s[0] + p.sink[0]) / 2 + range(rng, -1, 1) * bow,
        (s[1] + p.sink[1]) / 2 + range(rng, -1, 1) * bow,
        (s[2] + p.sink[2]) / 2 + range(rng, -1, 1) * bow,
      ],
      i * 3,
    );
    end.set(p.sink, i * 3);
    timing[i * 2] = rng();
    timing[i * 2 + 1] = 1 / range(rng, p.period[0], p.period[1]);
  }
  return { count: p.count, start, control, end, timing };
}

/**
 * A trail winding up a sphere from its equator to the summit at +y, as line-segment pairs (Trekking, §B Scene 5).
 * `lift` raises it slightly above the surface so it never z-fights the terrain.
 */
export function summitTrail(radius: number, turns: number, segments: number, lift: number): Float32Array {
  const out = new Float32Array(segments * 6);
  const point = (k: number): Vec3 => {
    const t = k / segments;
    const lat = t * (Math.PI / 2) * 0.97;
    const lon = t * turns * Math.PI * 2;
    const r = radius + lift;
    return [Math.cos(lat) * Math.cos(lon) * r, Math.sin(lat) * r, Math.cos(lat) * Math.sin(lon) * r];
  };
  for (let k = 0; k < segments; k++) {
    out.set(point(k), k * 6);
    out.set(point(k + 1), k * 6 + 3);
  }
  return out;
}
