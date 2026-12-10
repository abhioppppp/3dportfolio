import { Vector3 } from "three";
import { describe, expect, it } from "vitest";
import { CAMERA, DWELL_FRACTION } from "@/config/world";
import { scenes } from "@/data";
import { buildJourneySegments, holdKeyframe, progressAt, type JourneySection } from "@/lib/animation/journey";
import {
  blendFromPose,
  buildCameraPath,
  portraitWeight,
  samplePose,
  verticalFov,
  type PoseSample,
} from "@/components/canvas/camera/path";

const pose = (): PoseSample => ({ position: new Vector3(), target: new Vector3(), hFov: 0 });
const onPath = scenes.filter((s) => s.camera).sort((a, b) => a.order - b.order);
/** Every stop on the path: each scene's main pose, then its waypoints. */
const stops = onPath.flatMap((s) => [s.camera!, ...(s.camera!.waypoints ?? [])]);

describe("scene camera data", () => {
  it("has the Arrival keyframe first, with an intro pose, and at least two keyframes", () => {
    expect(onPath.length).toBeGreaterThanOrEqual(2);
    expect(onPath[0]?.id).toBe("arrival");
    expect(onPath[0]?.camera?.introFrom).toBeDefined();
  });

  it("keeps every camera inside the far plane of its target", () => {
    for (const stop of stops) {
      for (const p of [stop.landscape, stop.portrait]) {
        const d = new Vector3(...p.position).distanceTo(new Vector3(...p.target));
        expect(d).toBeGreaterThan(CAMERA.near);
        expect(d).toBeLessThan(CAMERA.far);
      }
    }
  });
});

describe("camera path", () => {
  const path = buildCameraPath(scenes);

  it("passes exactly through each keyframe and waypoint at integer progress", () => {
    expect(stops.length).toBeGreaterThan(onPath.length);
    stops.forEach((stop, k) => {
      const out = samplePose(path, k, 16 / 9, pose());
      expect(out.position.toArray()).toEqual(stop.landscape.position.map((v) => expect.closeTo(v, 6)));
      expect(out.target.toArray()).toEqual(stop.landscape.target.map((v) => expect.closeTo(v, 6)));
      expect(out.hFov).toBeCloseTo(stop.landscape.hFov, 6);
    });
  });

  it("uses portrait keyframes on tall screens and blends in between", () => {
    const portrait = onPath[0]!.camera!.portrait;
    const landscape = onPath[0]!.camera!.landscape;
    expect(samplePose(path, 0, 0.46, pose()).position.z).toBeCloseTo(portrait.position[2], 6);
    const mid = samplePose(path, 0, 0.8, pose()).position.z;
    expect(mid).toBeGreaterThan(Math.min(portrait.position[2], landscape.position[2]));
    expect(mid).toBeLessThan(Math.max(portrait.position[2], landscape.position[2]));
  });

  it("clamps progress to the path", () => {
    const end = samplePose(path, stops.length - 1, 1.6, pose());
    const beyond = samplePose(path, stops.length + 3, 1.6, pose());
    expect(beyond.position.distanceTo(end.position)).toBeLessThan(1e-9);
    expect(samplePose(path, -2, 1.6, pose()).position.distanceTo(samplePose(path, 0, 1.6, pose()).position)).toBe(0);
  });

  it("blends from the intro pose", () => {
    const intro = path.intro!;
    const at0 = blendFromPose(samplePose(path, 0, 1.6, pose()), intro, 0);
    expect(at0.position.toArray()).toEqual([...intro.position]);
    const rail = samplePose(path, 0, 1.6, pose());
    const at1 = blendFromPose(samplePose(path, 0, 1.6, pose()), intro, 1);
    expect(at1.position.distanceTo(rail.position)).toBe(0);
  });

  it("supports a single keyframe as a fixed pose", () => {
    const single = buildCameraPath(scenes.filter((s) => s.id === "arrival"));
    const a = samplePose(single, 0, 1.6, pose());
    const b = samplePose(single, 0.7, 1.6, pose());
    expect(a.position.distanceTo(b.position)).toBeLessThan(1e-9);
  });

  it("throws when no scene has keyframes", () => {
    expect(() => buildCameraPath([])).toThrow();
  });
});

describe("responsive framing (§L.4)", () => {
  it("weights portrait fully at or below 0.6 and landscape at or above 1", () => {
    expect(portraitWeight(0.46)).toBe(1);
    expect(portraitWeight(0.6)).toBe(1);
    expect(portraitWeight(1)).toBe(0);
    expect(portraitWeight(1.78)).toBe(0);
    expect(portraitWeight(0.8)).toBeCloseTo(0.5, 6);
  });

  it("keeps the horizontal FOV and clamps the vertical one to 35°–75°", () => {
    // 72° horizontal at 16:9 → 2·atan(tan 36° ÷ 1.778) ≈ 44.46° vertical.
    expect(verticalFov(72, 16 / 9)).toBeCloseTo(44.46, 2);
    expect(verticalFov(72, 0.46)).toBe(CAMERA.maxVFov);
    expect(verticalFov(20, 3)).toBe(CAMERA.minVFov);
  });
});

describe("journey segments (§D.4)", () => {
  const linear = (t: number) => t;
  // Arrival at 0, Education at 1500 px, a scene without keyframes at 3000 px, Experience at 4000 px; journey ends at 6000.
  const sections: JourneySection[] = [
    { id: "arrival", top: 0, keyframe: 0 },
    { id: "education", top: 1500, keyframe: 1 },
    { id: "skills", top: 3000, keyframe: null },
    { id: "experience", top: 4000, keyframe: 2 },
  ];
  const segs = buildJourneySegments(sections, 6000, 0.5);

  it("makes one contiguous segment per keyframe scene, skipping scenes without keyframes", () => {
    expect(segs.map((s) => s.sceneId)).toEqual(["arrival", "education", "experience"]);
    expect(segs.map((s) => [s.start, s.end])).toEqual([
      [0, 1500],
      [1500, 4000],
      [4000, 6000],
    ]);
    expect(segs[0]!.flightStart).toBe(750);
    expect(segs[1]!.flightStart).toBe(2750);
    // The last keyframe has nowhere to fly: it dwells to the end.
    expect(segs[2]!.flightStart).toBe(6000);
  });

  it("dwells on a keyframe, then eases into the next one as its section arrives", () => {
    expect(progressAt(segs, 0, linear)).toBe(0);
    expect(progressAt(segs, 750, linear)).toBe(0);
    expect(progressAt(segs, 1125, linear)).toBeCloseTo(0.5, 12);
    expect(progressAt(segs, 1500, linear)).toBe(1);
    // A scene without keyframes holds the previous one.
    expect(progressAt(segs, 2500, linear)).toBe(1);
    expect(progressAt(segs, 4000, linear)).toBe(2);
    expect(progressAt(segs, 9000, linear)).toBe(2);
    expect(progressAt(segs, 1125, (t) => t * t)).toBeCloseTo(0.25, 12);
  });

  it("splits a scene with waypoints evenly, one dwell and flight per keyframe", () => {
    const withWaypoint: JourneySection[] = [
      { id: "arrival", top: 0, keyframe: 0 },
      { id: "experience", top: 1000, keyframe: 1, keyframes: 2 },
      { id: "projects", top: 3000, keyframe: 3 },
    ];
    const s = buildJourneySegments(withWaypoint, 4000, 0.5);
    expect(s.map((x) => [x.sceneId, x.keyframe, x.start, x.flightStart, x.end])).toEqual([
      ["arrival", 0, 0, 500, 1000],
      ["experience", 1, 1000, 1500, 2000],
      ["experience", 2, 2000, 2500, 3000],
      ["projects", 3, 3000, 4000, 4000],
    ]);
    expect(progressAt(s, 1999, linear)).toBeCloseTo(1.998, 6);
    expect(progressAt(s, 2200, linear)).toBe(2);
    expect(progressAt(s, 3000, linear)).toBe(3);
  });

  it("returns 0 when nothing has keyframes", () => {
    expect(buildJourneySegments([{ id: "skills", top: 0, keyframe: null }], 1000, 0.5)).toEqual([]);
    expect(progressAt([], 500, linear)).toBe(0);
  });

  it("holds the scene's own keyframe, or the latest one before it, under reduced motion", () => {
    expect(holdKeyframe(sections, "arrival")).toBe(0);
    expect(holdKeyframe(sections, "education")).toBe(1);
    expect(holdKeyframe(sections, "skills")).toBe(1);
    expect(holdKeyframe(sections, "experience")).toBe(2);
  });

  it("uses the configured dwell fraction within [0, 1)", () => {
    expect(DWELL_FRACTION).toBeGreaterThanOrEqual(0);
    expect(DWELL_FRACTION).toBeLessThan(1);
  });
});
