import type { Vec3 } from "@/types/content";

/**
 * Placement on rings (docs/BLUEPRINT.md §B Scene 7: survey plates on a turning observatory ring; §B Scene 2: markers
 * around the home planet). Angles are about +y, measured so that an object at `angle` turned by `rotation.y = angle`
 * has its local +z pointing straight out from the ring's centre.
 */
export interface RingSlot {
  angle: number;
  /** Local to the ring's centre. */
  position: Vec3;
}

/** Point on a ring of `radius` at height `y`, at `angle`. */
export function ringPoint(radius: number, angle: number, y = 0): Vec3 {
  return [radius * Math.sin(angle), y, radius * Math.cos(angle)];
}

/**
 * `count` slots spread evenly over the arc from `start` to `end` (radians), each in the middle of its share, so
 * consecutive arcs laid end to end keep an even rhythm. Pure.
 */
export function arcSlots(count: number, radius: number, start: number, end: number, y = 0): RingSlot[] {
  if (!Number.isInteger(count) || count < 0) throw new Error("arcSlots: count must be a whole number");
  return Array.from({ length: count }, (_, i) => {
    const angle = start + ((i + 0.5) / count) * (end - start);
    return { angle, position: ringPoint(radius, angle, y) };
  });
}

/** Line-segment pairs approximating a full circle of `radius` at height `y` (orbit paths, ring guides). */
export function circleSegments(radius: number, segments: number, y = 0): Float32Array {
  const out = new Float32Array(segments * 6);
  for (let i = 0; i < segments; i++) {
    const a = (i / segments) * Math.PI * 2;
    const b = ((i + 1) / segments) * Math.PI * 2;
    out.set([...ringPoint(radius, a, y), ...ringPoint(radius, b, y)], i * 6);
  }
  return out;
}
