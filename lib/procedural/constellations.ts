import type { Vec3 } from "@/types/content";
import { createRng, range } from "./random";

/**
 * Skill constellations (docs/BLUEPRINT.md §B Scene 6, §F.2). One cluster per category, in a zig-zag column
 * that faces the camera; each skill is a star whose size grows with how many projects and roles list it (a count
 * from the data, never a rating). Links come from `skillLinks`. Pure: same seed and input, same layout.
 */
export interface ConstellationInput {
  categories: readonly { id: string; order: number }[];
  skills: readonly { id: string; categoryId: string }[];
  /** skill id → number of records listing it. Missing = 0. */
  usage: ReadonlyMap<string, number>;
  links: readonly { a: string; b: string; weight: number }[];
}

export interface ConstellationParams {
  /** Horizontal distance between the left and right cluster columns. */
  columnGap: number;
  /** Vertical step from one category to the next (they alternate left and right, top to bottom). */
  rowGap: number;
  /** The right-hand column sits this much further back (local −z), so the column reads in depth. */
  depth: number;
  /** Cluster radius for a one-star category; grows with √n. */
  clusterRadius: number;
  /** Star size range in scene units (unused skills get the minimum). */
  size: readonly [min: number, max: number];
}

export interface ConstellationStar {
  id: string;
  categoryId: string;
  position: Vec3;
  size: number;
  /** 0 to 1: share of the most-used skill's count. */
  brightness: number;
}

export interface Constellations {
  stars: ConstellationStar[];
  /** Category id → cluster centre. */
  centers: Map<string, Vec3>;
  positions: Float32Array;
  sizes: Float32Array;
  brightness: Float32Array;
  /** Line-segment pairs; links inside a category first, then links across categories. */
  linkPositions: Float32Array;
  /** Per vertex: 1 inside a category, 0 across categories (drawn fainter). */
  linkInside: Float32Array;
}

const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));

export function layoutConstellations(seed: number, input: ConstellationInput, p: ConstellationParams): Constellations {
  const rng = createRng(seed);
  const cats = [...input.categories].sort((a, b) => a.order - b.order);
  const centers = new Map<string, Vec3>();
  // A zig-zag column, first category at the top: tall rather than wide, to sit beside a text plate.
  cats.forEach((c, i) => {
    const side = cats.length === 1 ? 0 : i % 2 === 0 ? -1 : 1;
    centers.set(c.id, [(side * p.columnGap) / 2, ((cats.length - 1) / 2 - i) * p.rowGap, side > 0 ? -p.depth : 0]);
  });

  const maxUse = Math.max(1, ...input.usage.values());
  const stars: ConstellationStar[] = [];
  for (const c of cats) {
    const members = input.skills.filter((s) => s.categoryId === c.id);
    const center = centers.get(c.id)!;
    const spread = p.clusterRadius * Math.sqrt(members.length);
    const turn = rng() * Math.PI * 2;
    members.forEach((s, k) => {
      // Sunflower spiral with jitter: even spacing that still reads as hand-placed.
      const r = spread * Math.sqrt((k + 0.5) / members.length);
      const a = turn + k * GOLDEN_ANGLE;
      const use = input.usage.get(s.id) ?? 0;
      const brightness = use / maxUse;
      stars.push({
        id: s.id,
        categoryId: c.id,
        position: [
          center[0] + Math.cos(a) * r + range(rng, -0.15, 0.15) * p.clusterRadius,
          center[1] + Math.sin(a) * r * 0.8 + range(rng, -0.15, 0.15) * p.clusterRadius,
          center[2] + range(rng, -0.6, 0.6) * p.clusterRadius,
        ],
        size: p.size[0] + (p.size[1] - p.size[0]) * Math.sqrt(brightness),
        brightness,
      });
    });
  }

  const byId = new Map(stars.map((s) => [s.id, s]));
  const valid = input.links.filter((l) => byId.has(l.a) && byId.has(l.b));
  const isInside = (l: { a: string; b: string }) => byId.get(l.a)!.categoryId === byId.get(l.b)!.categoryId;
  const ordered = [...valid.filter(isInside), ...valid.filter((l) => !isInside(l))];
  const linkPositions = new Float32Array(ordered.length * 6);
  const linkInside = new Float32Array(ordered.length * 2);
  ordered.forEach((l, i) => {
    linkPositions.set(byId.get(l.a)!.position, i * 6);
    linkPositions.set(byId.get(l.b)!.position, i * 6 + 3);
    const inside = isInside(l) ? 1 : 0;
    linkInside[i * 2] = inside;
    linkInside[i * 2 + 1] = inside;
  });

  return {
    stars,
    centers,
    positions: new Float32Array(stars.flatMap((s) => [...s.position])),
    sizes: new Float32Array(stars.map((s) => s.size)),
    brightness: new Float32Array(stars.map((s) => s.brightness)),
    linkPositions,
    linkInside,
  };
}
