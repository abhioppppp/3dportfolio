import { Vector3 } from "three";
import { describe, expect, it } from "vitest";
import { CAMERA, DWELL_FRACTION } from "@/config/world";
import { scenes } from "@/data";
import { buildJourneySegments } from "@/lib/animation/journey";
import {
  blendFromPose,
  buildCameraPath,
  portraitWeight,
  samplePose,
  verticalFov,
  type PoseSample,
} from "@/components/canvas/camera/path";
import type { Scene } from "@/types/content";

const pose = (): PoseSample => ({ position: new Vector3(), target: new Vector3(), hFov: 0 });
const onPath = scenes.filter((s) => s.camera).sort((a, b) => a.order - b.order);

describe("scene camera data", () => {
  it("has the Arrival keyframe first, with an intro pose, and at least two keyframes", () => {
    expect(onPath.length).toBeGreaterThanOrEqual(2);
    expect(onPath[0]?.id).toBe("arrival");
    expect(onPath[0]?.camera?.introFrom).toBeDefined();
  });

  it("keeps every camera inside the far plane of its target", () => {
    for (const s of onPath) {
      for (const p of [s.camera!.landscape, s.camera!.portrait]) {
        const d = new Vector3(...p.position).distanceTo(new Vector3(...p.target));
        expect(d).toBeGreaterThan(CAMERA.near);
        expect(d).toBeLessThan(CAMERA.far);
      }
    }
  });
});

describe("camera path", () => {
  const path = buildCameraPath(scenes);

  it("passes exactly through each keyframe at integer progress", () => {
    onPath.forEach((scene, k) => {
      const out = samplePose(path, k, 16 / 9, pose());
      expect(out.position.toArray()).toEqual(scene.camera!.landscape.position.map((v) => expect.closeTo(v, 6)));
      expect(out.target.toArray()).toEqual(scene.camera!.landscape.target.map((v) => expect.closeTo(v, 6)));
      expect(out.hFov).toBeCloseTo(scene.camera!.landscape.hFov, 6);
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
    const end = samplePose(path, onPath.length - 1, 1.6, pose());
    const beyond = samplePose(path, onPath.length + 3, 1.6, pose());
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
  const segs = buildJourneySegments(scenes, DWELL_FRACTION);

  it("covers [0, 1] in order with one segment per keyframe", () => {
    expect(segs.map((s) => s.sceneId)).toEqual(onPath.map((s) => s.id));
    expect(segs[0]!.start).toBe(0);
    expect(segs.at(-1)!.end).toBe(1);
    for (let i = 1; i < segs.length; i++) expect(segs[i]!.start).toBeCloseTo(segs[i - 1]!.end, 12);
    for (const s of segs) expect(s.flightStart).toBeGreaterThanOrEqual(s.start);
  });

  it("starts each segment when its section reaches the viewport top", () => {
    const fake = (id: Scene["id"], order: number, scrollLength: number): Scene => ({
      ...scenes[0]!,
      id,
      order,
      scrollLength,
    });
    // Sections of 2 and 3 viewports: scrollable 4 vh; the second section's top arrives after 2 vh.
    const s = buildJourneySegments([fake("arrival", 1, 2), fake("education", 3, 3)], 0.5);
    expect(s[1]!.start).toBeCloseTo(0.5, 12);
    expect(s[0]!.flightStart).toBeCloseTo(0.25, 12);
    expect(s[1]!.flightStart).toBe(1);
  });

  it("ignores scenes without keyframes and returns nothing when the journey cannot scroll", () => {
    expect(buildJourneySegments(scenes.filter((s) => !s.camera), DWELL_FRACTION)).toEqual([]);
    expect(buildJourneySegments([{ ...onPath[0]!, scrollLength: 1 }], DWELL_FRACTION)).toEqual([]);
  });
});
