import { describe, expect, it } from "vitest";
import { Vector3 } from "three";
import { buildCameraPath, sampleStop, type PoseSample } from "@/components/canvas/camera/path";
import { CAMERA, ENDING, REGION_ANCHORS } from "@/config/world";
import { endingAt, endingRange, type JourneySection } from "@/lib/animation/journey";
import { journeyScenes, keyframeScenes } from "@/lib/content/journey";
import { generateRoute } from "@/lib/procedural/route";
import type { Vec3 } from "@/types/content";

/** Phase 9: the route-reveal ending. */
describe("endingRange / endingAt", () => {
  const sections: JourneySection[] = [
    { id: "arrival", top: 0, keyframe: 0 },
    { id: "contact", top: 15300, keyframe: 11 },
  ];

  it("starts a set share of a viewport past the last section's top and ends with the journey", () => {
    expect(endingRange(sections, 16470, 900, 0.35)).toEqual({ start: 15300 + 315, end: 16470 });
    expect(endingRange(sections, 15400, 900, 0.35)).toBeNull();
    expect(endingRange([], 100, 900, 0.35)).toBeNull();
  });

  it("eases from 0 to 1 across the range and holds outside it", () => {
    const range = { start: 100, end: 200 };
    expect(endingAt(range, 0)).toBe(0);
    expect(endingAt(range, 100)).toBe(0);
    expect(endingAt(range, 150)).toBeCloseTo(0.5);
    expect(endingAt(range, 125)).toBeLessThan(0.25);
    expect(endingAt(range, 200)).toBe(1);
    expect(endingAt(range, 999)).toBe(1);
    expect(endingAt(null, 999)).toBe(0);
  });
});

describe("generateRoute", () => {
  const anchors: Vec3[] = [
    [0, 0, 0],
    [100, 0, 0],
    [100, 0, -300],
  ];

  it("passes through every anchor, in order, with along running 0 → 1 by arc length", () => {
    const r = generateRoute(anchors, 16);
    expect(r.positions.length).toBe(r.along.length * 3);
    expect(r.along.length).toBe(2 * 16 + 1);
    expect(r.nodeAlong).toHaveLength(3);
    expect(r.nodeAlong[0]).toBe(0);
    expect(r.nodeAlong[2]).toBe(1);
    // The first segment is about a quarter of the length.
    expect(r.nodeAlong[1]).toBeGreaterThan(0.2);
    expect(r.nodeAlong[1]).toBeLessThan(0.3);
    for (let i = 1; i < r.along.length; i++) expect(r.along[i]).toBeGreaterThan(r.along[i - 1]!);
    const at = (i: number) => [r.positions[i * 3], r.positions[i * 3 + 1], r.positions[i * 3 + 2]];
    expect(at(0)).toEqual([0, 0, 0]);
    expect(at(16)).toEqual([100, 0, 0]);
    expect(at(32)).toEqual([100, 0, -300]);
  });

  it("is pure and rejects a single anchor", () => {
    expect(generateRoute(anchors, 8)).toEqual(generateRoute(anchors, 8));
    expect(() => generateRoute([[0, 0, 0]], 8)).toThrow();
  });
});

describe("the ending overview", () => {
  const path = buildCameraPath(keyframeScenes);
  const anchors = journeyScenes.map((s) => s.id).filter((id) => id in REGION_ANCHORS);
  const pose: PoseSample = { position: new Vector3(), target: new Vector3(), hFov: 0 };

  it("belongs to the last scene", () => {
    expect(path.outro).toBeDefined();
    expect(keyframeScenes.at(-1)?.camera?.outro).toBe(path.outro);
  });

  it.each([
    ["landscape", 16 / 10],
    ["portrait", 9 / 19.5],
  ])("in %s, every scene lies in front of the camera and inside the far plane", (_, aspect) => {
    sampleStop(path.outro!, aspect, pose);
    const forward = pose.target.clone().sub(pose.position).normalize();
    for (const id of anchors) {
      const a = REGION_ANCHORS[id as keyof typeof REGION_ANCHORS];
      const v = new Vector3(...a).sub(pose.position);
      const depth = v.dot(forward);
      expect(depth, id).toBeGreaterThan(CAMERA.near);
      expect(v.length(), id).toBeLessThan(CAMERA.far * 0.95);
    }
  });

  it("in landscape, frames the whole route inside the horizontal field of view", () => {
    sampleStop(path.outro!, 16 / 10, pose);
    const forward = pose.target.clone().sub(pose.position).normalize();
    const right = forward.clone().cross(new Vector3(0, 1, 0)).normalize();
    const half = Math.tan(((pose.hFov / 2) * Math.PI) / 180);
    for (const id of anchors) {
      const v = new Vector3(...REGION_ANCHORS[id as keyof typeof REGION_ANCHORS]).sub(pose.position);
      expect(Math.abs(v.dot(right) / v.dot(forward)), id).toBeLessThan(half);
    }
  });

  it("keeps its reveal settings sane", () => {
    expect(ENDING.startAfterViewports).toBeGreaterThan(0);
    expect(ENDING.route.opacity).toBeLessThanOrEqual(1);
  });
});
