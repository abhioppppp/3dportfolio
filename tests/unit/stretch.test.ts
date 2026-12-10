import { Euler, PerspectiveCamera, Vector3 } from "three";
import { describe, expect, it } from "vitest";
import { KEY_LIGHTS, REGION_ANCHORS, STARFIELD, type RegionId } from "@/config/world";
import { certifications, education, integrations, leadership, achievements, originMarkers, scenes } from "@/data";
import { buildCameraPath, samplePose, verticalFov } from "@/components/canvas/camera/path";
import { isBlackKey, keyArc, PIANO_KEYS, stringShape, VIOLIN_TUNING, violinStrings } from "@/lib/procedural/instruments";
import { arcSlots, circleSegments, ringPoint } from "@/lib/procedural/observatory";
import { keyframeIndex } from "@/lib/content/journey";
import { markerId } from "@/lib/content/ids";
import { githubBeaconCount, surveyPlates } from "@/lib/world/layout";
import type { Vec3 } from "@/types/content";

/** Phase 7 (docs/BLUEPRINT.md §Q): the stretch scenes' generators, plates and placement. */

const v3 = (v: Vec3 | Float32Array, i = 0) => new Vector3(v[i]!, v[i + 1]!, v[i + 2]!);

describe("violin strings (§B Scene 8)", () => {
  const params = { length: 150, nutSpacing: 3.2, bridgeSpacing: 5.2, arch: 0.9, slowdown: 60 };

  it("tunes four strings G, D, A, E from low to high, slowed down by the same factor", () => {
    const strings = violinStrings(params);
    expect(strings.map((s) => s.note)).toEqual(["G", "D", "A", "E"]);
    expect(strings.map((s) => s.hz)).toEqual([196, 293.66, 440, 659.25]);
    for (let i = 1; i < strings.length; i++) expect(strings[i]!.hz).toBeGreaterThan(strings[i - 1]!.hz);
    for (const s of strings) expect(s.visualHz).toBeCloseTo(s.hz / params.slowdown, 9);
    expect(violinStrings(params)).toEqual(strings);
  });

  it("runs each string from the nut to the bridge, fanning out towards the bridge with the middle strings raised", () => {
    const strings = violinStrings(params);
    for (const s of strings) {
      expect(s.from[0]).toBe(-75);
      expect(s.to[0]).toBe(75);
      expect(s.from[1]).toBe(0);
    }
    expect(strings[3]!.from[2] - strings[0]!.from[2]).toBeCloseTo(3 * params.nutSpacing, 9);
    expect(strings[3]!.to[2] - strings[0]!.to[2]).toBeCloseTo(3 * params.bridgeSpacing, 9);
    expect(strings.map((s) => s.to[1])).toEqual([0, 0.9, 0.9, 0]);
    expect(() => violinStrings({ ...params, slowdown: 0 })).toThrow();
  });

  it("vibrates as a standing wave: still at both ends, largest near the middle", () => {
    for (const phase of [0, 0.7, 2]) {
      expect(stringShape(0, phase)).toBeCloseTo(0, 9);
      expect(stringShape(1, phase)).toBeCloseTo(0, 9);
    }
    expect(Math.abs(stringShape(0.5, 0))).toBeGreaterThan(Math.abs(stringShape(0.1, 0)));
  });
});

describe("piano key arc (§B Scene 8)", () => {
  const arc = keyArc({ radius: 165, span: 1.9, whiteHeight: 36, blackHeight: 22, blackLift: 16 });

  it("has the 88 keys of a piano: 52 white and 36 black, from A0 to C8", () => {
    expect(arc.count).toBe(PIANO_KEYS);
    expect(arc.white).toBe(52);
    expect(arc.black).toBe(36);
    expect(isBlackKey(0)).toBe(false); // A0
    expect(isBlackKey(1)).toBe(true); // A♯0
    expect(isBlackKey(87)).toBe(false); // C8
    expect([...arc.isBlack].filter(Boolean).length).toBe(36);
  });

  it("puts every bar on the arc, facing its centre, each black key between its white neighbours and shorter", () => {
    const angle = (k: number) => Math.atan2(arc.positions[k * 3]!, -arc.positions[k * 3 + 2]!);
    for (let k = 0; k < arc.count; k++) {
      expect(Math.hypot(arc.positions[k * 3]!, arc.positions[k * 3 + 2]!)).toBeCloseTo(165, 4);
      expect(arc.yaw[k]).toBeCloseTo(-angle(k), 5);
      if (arc.isBlack[k]) {
        expect(angle(k)).toBeGreaterThan(angle(k - 1));
        expect(angle(k)).toBeLessThan(angle(k + 1));
        expect(arc.heights[k]).toBeLessThan(arc.heights[k - 1]!);
        expect(arc.positions[k * 3 + 1]).toBe(16);
      }
    }
    expect(angle(0)).toBeGreaterThan(-0.95);
    expect(angle(87)).toBeLessThan(0.95);
  });
});

describe("rings (§B Scenes 2 and 7)", () => {
  it("spreads slots evenly over an arc, each in the middle of its share", () => {
    const slots = arcSlots(4, 10, 0, 2);
    expect(slots.map((s) => s.angle)).toEqual([0.25, 0.75, 1.25, 1.75]);
    for (const s of slots) expect(Math.hypot(s.position[0], s.position[2])).toBeCloseTo(10, 9);
    expect(arcSlots(0, 10, 0, 1)).toEqual([]);
    expect(() => arcSlots(1.5, 10, 0, 1)).toThrow();
  });

  it("points an object turned by its slot angle straight out from the centre", () => {
    const angle = 1.1;
    const outward = new Vector3(0, 0, 1).applyEuler(new Euler(0, angle, 0));
    expect(outward.distanceTo(v3(ringPoint(1, angle)))).toBeLessThan(1e-9);
  });

  it("draws closed circles", () => {
    const c = circleSegments(5, 32, 2);
    expect(c.length).toBe(32 * 6);
    expect(v3(c, c.length - 3).distanceTo(v3(c, 0))).toBeLessThan(1e-5);
    for (let i = 0; i < c.length; i += 3) expect(c[i + 1]).toBe(2);
  });
});

describe("survey plates (§B Scene 7)", () => {
  const plates = surveyPlates();

  it("derives one plate per academic result, LeetCode, service award and leadership role, grouped in ring order", () => {
    const count = (g: string) => plates.filter((p) => p.group === g).length;
    const universe = <T extends { surfaces: string[] }>(list: T[]) => list.filter((r) => r.surfaces.includes("universe"));
    expect(count("academic")).toBe(universe(certifications).length + universe(education).filter((e) => e.grade).length);
    expect(count("competitive")).toBe(1 + universe(achievements).filter((a) => a.kind === "competitive").length);
    expect(count("service")).toBe(universe(achievements).filter((a) => a.kind === "service").length);
    expect(count("leadership")).toBe(universe(leadership).length);
    const order = plates.map((p) => p.group);
    expect(order).toEqual([...order].sort((a, b) => ["academic", "competitive", "service", "leadership"].indexOf(a) - ["academic", "competitive", "service", "leadership"].indexOf(b)));
    expect(new Set(plates.map((p) => p.id)).size).toBe(plates.length);
  });

  it("never shows a Quick-View-only record (Wildlife Ecology)", () => {
    expect(plates.some((p) => p.label === "Wildlife Ecology")).toBe(false);
  });

  it("adds a GitHub beacon per featured repository", () => {
    expect(githubBeaconCount()).toBe(integrations.github.featuredRepos.length);
  });

  it("names markers so DOM elements and objects agree", () => {
    expect(markerId.plates("leadership")).toBe("plates:leadership");
    expect(markerId.origin(originMarkers[0]!.id)).toBe("origin:nitt");
    expect(markerId.string(VIOLIN_TUNING[0]!.id)).toBe("string:g");
  });
});

describe("world placement (Phase 7)", () => {
  const ids = Object.keys(REGION_ANCHORS) as RegionId[];

  it("gives every scene a region anchor and a key light", () => {
    expect(ids.sort()).toEqual(scenes.map((s) => s.id).sort());
    for (const id of ids) expect(KEY_LIGHTS[id]).toBeDefined();
  });

  it("keeps neighbouring regions well apart along the route", () => {
    const route = [...scenes].sort((a, b) => a.order - b.order).map((s) => v3(REGION_ANCHORS[s.id]));
    for (let i = 1; i < route.length; i++) expect(route[i]!.distanceTo(route[i - 1]!)).toBeGreaterThan(250);
  });

  it("moved the Contact keyframes with its anchor, so its framing is unchanged", () => {
    const contact = scenes.find((s) => s.id === "contact")!.camera!;
    const offset = v3(contact.landscape.position).sub(v3(REGION_ANCHORS.contact));
    // Offset from the Phase 4 anchor [2120, 10, -2560] to the Phase 4 keyframe [2010.5, 36.1, -2462.6].
    expect(offset.distanceTo(new Vector3(-109.5, 26.1, 97.4))).toBeLessThan(1e-6);
  });

  it("keeps a near star shell around every third of the route", () => {
    const fixed = STARFIELD.shells.filter((s) => !s.followCamera);
    for (const id of ids) {
      const near = fixed.some((s) => v3(REGION_ANCHORS[id]).distanceTo(v3(s.center! as unknown as Vec3)) < s.outerRadius);
      expect(near, id).toBe(true);
    }
  });

  it("shows each region's anchor from its scene's main keyframe, in landscape and in portrait", () => {
    const path = buildCameraPath(scenes);
    for (const aspect of [1.6, 0.46]) {
      for (const scene of scenes) {
        const pose = samplePose(path, keyframeIndex(scene.id)!, aspect, { position: new Vector3(), target: new Vector3(), hFov: 0 });
        const camera = new PerspectiveCamera(verticalFov(pose.hFov, aspect), aspect, 0.1, 10000);
        camera.position.copy(pose.position);
        camera.lookAt(pose.target);
        camera.updateMatrixWorld();
        const p = v3(REGION_ANCHORS[scene.id]).project(camera);
        expect(p.z < 1 && Math.abs(p.x) < 1 && Math.abs(p.y) < 1, `${scene.id} at ${aspect}`).toBe(true);
      }
    }
  });
});
