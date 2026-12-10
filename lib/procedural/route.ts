import type { Vec3 } from "@/types/content";

/**
 * The route through every scene, for the route-reveal ending (Phase 9). Pure: a centripetal Catmull–Rom spline
 * through the scene anchors in journey order, sampled into a polyline. `along` runs 0 → 1 by arc length, so a
 * reveal uniform lights the route at an even pace whatever the gaps between scenes; `nodeAlong` gives each anchor's
 * place on that scale, so its node lights as the line reaches it.
 */
export interface Route {
  /** xyz per vertex, for a line strip. */
  positions: Float32Array;
  /** 0 at the first anchor, 1 at the last, by arc length. */
  along: Float32Array;
  /** Each anchor's `along` value. */
  nodeAlong: number[];
}

type V = [number, number, number];

/** Centripetal Catmull–Rom (alpha 0.5) between p1 and p2 at t ∈ [0, 1] (Barry–Goldman form). */
function catmullRom(p0: V, p1: V, p2: V, p3: V, t: number): V {
  const knot = (a: V, b: V, ti: number) => ti + Math.max(Math.sqrt(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2])), 1e-6);
  const t0 = 0;
  const t1 = knot(p0, p1, t0);
  const t2 = knot(p1, p2, t1);
  const t3 = knot(p2, p3, t2);
  const u = t1 + (t2 - t1) * t;
  const lerp = (a: V, b: V, ta: number, tb: number): V => {
    const w = (u - ta) / (tb - ta);
    return [a[0] + (b[0] - a[0]) * w, a[1] + (b[1] - a[1]) * w, a[2] + (b[2] - a[2]) * w];
  };
  const a1 = lerp(p0, p1, t0, t1);
  const a2 = lerp(p1, p2, t1, t2);
  const a3 = lerp(p2, p3, t2, t3);
  const b1 = lerp(a1, a2, t0, t2);
  const b2 = lerp(a2, a3, t1, t3);
  return lerp(b1, b2, t1, t2);
}

export function generateRoute(anchors: readonly Vec3[], samplesPerSegment: number): Route {
  if (anchors.length < 2) throw new Error("A route needs at least two anchors");
  const pts: V[] = anchors.map((a) => [a[0], a[1], a[2]]);
  // Mirror the ends so the curve starts and finishes exactly on the first and last anchors.
  const mirror = (a: V, b: V): V => [2 * a[0] - b[0], 2 * a[1] - b[1], 2 * a[2] - b[2]];
  const ext = [mirror(pts[0]!, pts[1]!), ...pts, mirror(pts[pts.length - 1]!, pts[pts.length - 2]!)];

  const verts: V[] = [];
  const nodeIndex: number[] = [0];
  for (let s = 0; s < pts.length - 1; s++) {
    for (let i = s === 0 ? 0 : 1; i <= samplesPerSegment; i++) {
      verts.push(catmullRom(ext[s]!, ext[s + 1]!, ext[s + 2]!, ext[s + 3]!, i / samplesPerSegment));
    }
    nodeIndex.push(verts.length - 1);
  }

  const cumulative = new Float64Array(verts.length);
  for (let i = 1; i < verts.length; i++) {
    const a = verts[i - 1]!;
    const b = verts[i]!;
    cumulative[i] = cumulative[i - 1]! + Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  }
  const total = cumulative[verts.length - 1]!;
  const positions = new Float32Array(verts.length * 3);
  const along = new Float32Array(verts.length);
  verts.forEach((v, i) => {
    positions.set(v, i * 3);
    along[i] = cumulative[i]! / total;
  });
  return { positions, along, nodeAlong: nodeIndex.map((i) => along[i]!) };
}
