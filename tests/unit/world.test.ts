import { Matrix4, PerspectiveCamera, Vector3 } from "three";
import { describe, expect, it } from "vitest";
import { GPU_BUDGETS } from "@/config/budgets";
import { QUALITY_TIERS } from "@/config/quality";
import { FOCUS, GALAXY, REGION_ANCHORS } from "@/config/world";
import { education, experience, projects, scenes } from "@/data";
import { buildCameraPath, samplePose, verticalFov, type PoseSample } from "@/components/canvas/camera/path";
import { focusPose } from "@/components/canvas/camera/focus";
import { articleId } from "@/lib/content/ids";
import { keyframeIndex } from "@/lib/content/journey";
import { layoutConstellations } from "@/lib/procedural/constellations";
import { armAngle, armPoint, generateGalaxy, type GalaxyParams } from "@/lib/procedural/galaxy";
import { bandedOrbits, orbitPoint, type BandParams, orbitPointAt, orbitSegments, packOrbits, type OrbitSpec } from "@/lib/procedural/orbits";
import { generateLattice, generateStream, summitTrail } from "@/lib/procedural/structures";
import { focusTargets, galaxyToWorld, planetPosition, stationPosition, stationRecords } from "@/lib/world/layout";
import { REGION_ORDER, regionsToMount } from "@/lib/world/regions";
import type { Vec3 } from "@/types/content";

const v3 = (v: Vec3 | Float32Array, i = 0) => new Vector3(v[i]!, v[i + 1]!, v[i + 2]!);

const GALAXY_PARAMS: GalaxyParams = {
  count: 4000,
  radius: GALAXY.radius,
  arms: GALAXY.arms,
  spin: GALAXY.spin,
  randomness: GALAXY.randomness,
  randomnessPower: GALAXY.randomnessPower,
  thickness: GALAXY.thickness,
  coreFraction: GALAXY.coreFraction,
  size: GALAXY.size,
  coreColor: [1, 0.9, 0.7],
  edgeColor: [0.5, 0.6, 1],
};

describe("generateGalaxy", () => {
  it("is pure and sized by count", () => {
    const a = generateGalaxy(7, GALAXY_PARAMS);
    const b = generateGalaxy(7, GALAXY_PARAMS);
    expect(a.positions).toEqual(b.positions);
    expect(a.colors).toEqual(b.colors);
    expect(a.positions.length).toBe(4000 * 3);
    expect(a.sizes.length).toBe(4000);
    expect(generateGalaxy(8, GALAXY_PARAMS).positions).not.toEqual(a.positions);
  });

  it("keeps points in a thin disc around the core, with sizes in range and non-negative colours", () => {
    const g = generateGalaxy(3, GALAXY_PARAMS);
    for (let i = 0; i < g.count; i++) {
      const p = v3(g.positions, i * 3);
      expect(Math.hypot(p.x, p.z)).toBeLessThan(GALAXY.radius * 1.5);
      expect(Math.abs(p.y)).toBeLessThan(GALAXY.radius * 0.2);
      // Float32 storage: allow for rounding at the ends of the range.
      expect(g.sizes[i]).toBeGreaterThanOrEqual(GALAXY.size[0] - 1e-6);
      expect(g.sizes[i]).toBeLessThanOrEqual(GALAXY.size[1] + 1e-6);
      for (let c = 0; c < 3; c++) expect(g.colors[i * 3 + c]).toBeGreaterThanOrEqual(0);
    }
  });

  it("scales every colour by the exposure", () => {
    const one = generateGalaxy(5, GALAXY_PARAMS);
    const half = generateGalaxy(5, { ...GALAXY_PARAMS, exposure: 0.5 });
    expect(half.positions).toEqual(one.positions);
    for (let i = 0; i < 300; i++) expect(half.colors[i]).toBeCloseTo(one.colors[i]! * 0.5, 6);
  });

  it("places arm points on the arm's winding angle", () => {
    const p = armPoint(GALAXY, 1, 100);
    expect(Math.atan2(p[2], p[0])).toBeCloseTo(Math.atan2(Math.sin(armAngle(GALAXY, 1, 100)), Math.cos(armAngle(GALAXY, 1, 100))), 9);
    expect(Math.hypot(p[0], p[2])).toBeCloseTo(100, 9);
    expect(p[1]).toBe(0);
  });

  it("rejects bad parameters", () => {
    expect(() => generateGalaxy(1, { ...GALAXY_PARAMS, count: -1 })).toThrow();
    expect(() => generateGalaxy(1, { ...GALAXY_PARAMS, radius: 0 })).toThrow();
    expect(generateGalaxy(1, { ...GALAXY_PARAMS, count: 0 }).positions.length).toBe(0);
  });
});

describe("orbits", () => {
  const spec: OrbitSpec = {
    center: [10, -4, 3],
    radius: 6,
    speed: 0.5,
    phase: 0.3,
    inclination: 0.4,
    node: 1.1,
    size: 1,
    color: [1, 1, 1],
  };

  it("tilts about X (lifting +z towards +y), then turns about Y by the node", () => {
    const m = new Matrix4().makeRotationY(spec.node).multiply(new Matrix4().makeRotationX(-spec.inclination));
    for (const theta of [0, 0.7, 2, 4.5]) {
      const local = new Vector3(Math.cos(theta) * spec.radius, 0, Math.sin(theta) * spec.radius);
      const expected = local.applyMatrix4(m).add(v3(spec.center));
      const got = v3(orbitPointAt(spec, theta));
      expect(got.distanceTo(expected)).toBeLessThan(1e-9);
    }
  });

  it("stays on its circle, and moves by speed × time from its phase", () => {
    for (const t of [0, 1, 7.5]) expect(v3(orbitPoint(spec, t)).distanceTo(v3(spec.center))).toBeCloseTo(6, 9);
    expect(orbitPoint(spec, 2)).toEqual(orbitPointAt(spec, spec.phase + spec.speed * 2));
    // An offset circle passes through the centre point when offset = radius (Smart MCQ's convergent tracks).
    expect(v3(orbitPointAt({ ...spec, offset: spec.radius }, Math.PI)).distanceTo(v3(spec.center))).toBeLessThan(1e-9);
  });

  it("traces closed orbit paths, and dashed ones with every other segment", () => {
    const full = orbitSegments([spec, spec], 32);
    expect(full.length).toBe(2 * 32 * 6);
    expect(v3(full, full.length / 2 - 3).distanceTo(v3(full, 0))).toBeLessThan(1e-4);
    expect(orbitSegments([spec], 32, true).length).toBe(16 * 6);
  });

  it("packs orbits into per-instance attributes", () => {
    const packed = packOrbits([spec, { ...spec, offset: 2, emissive: true }]);
    expect(packed.count).toBe(2);
    expect([...packed.orbit.subarray(0, 4)]).toEqual([6, 0.5, expect.closeTo(0.3, 6), 1]);
    expect([...packed.tilt.subarray(4, 8)]).toEqual([expect.closeTo(0.4, 6), expect.closeTo(1.1, 6), 2, 1]);
    expect([...packed.center.subarray(3, 6)]).toEqual([10, -4, 3]);
  });

  it("spreads banded satellites over their bands, outer bands slower", () => {
    const specs = bandedOrbits(4, {
      center: [0, 0, 0],
      perBand: [2, 3, 4],
      innerRadius: 10,
      bandGap: 4,
      size: [0.2, 0.5],
      speed: 0.3,
      maxInclination: 0.2,
      color: [1, 1, 1],
    });
    expect(specs.length).toBe(9);
    expect([...new Set(specs.map((s) => s.radius))]).toEqual([10, 14, 18]);
    expect(specs[8]!.speed).toBeLessThan(specs[0]!.speed);
    expect(bandedOrbits(4, BAND)).toEqual(bandedOrbits(4, BAND));
  });
});

const BAND: BandParams = {
  center: [0, 0, 0],
  perBand: [1],
  innerRadius: 5,
  bandGap: 2,
  size: [0.1, 0.2],
  speed: 1,
  maxInclination: 0.1,
  color: [1, 1, 1],
};

describe("structures", () => {
  it("builds a lattice with its core at the centre and struts between neighbours", () => {
    const l = generateLattice(9, { count: 112, core: 4, spacing: 2, extent: [5, 3, 3], legacyBelow: -0.2 });
    expect(l.count).toBe(112);
    expect(l.positions.length).toBe(112 * 3);
    expect(l.core.length).toBe(4);
    const radius = (i: number) => v3(l.positions, i * 3).length();
    const coreMax = Math.max(...l.core.map(radius));
    for (let i = 0; i < l.count; i++) if (!l.core.includes(i)) expect(radius(i)).toBeGreaterThanOrEqual(coreMax - 1e-9);
    for (let s = 0; s < l.struts.length; s += 6) expect(v3(l.struts, s).distanceTo(v3(l.struts, s + 3))).toBeCloseTo(2, 6);
    expect(l.legacy.some((x) => x === 1)).toBe(true);
    expect(l.legacy.some((x) => x === 0)).toBe(true);
    expect(() => generateLattice(9, { count: 1000, core: 4, spacing: 2, extent: [2, 2, 2], legacyBelow: 0 })).toThrow();
  });

  it("streams particles from the sources to the sink", () => {
    const s = generateStream(2, { count: 50, sources: [[0, 0, 0], [10, 0, 0]], sink: [5, 8, 0], spread: 1, bow: 0.2, period: [2, 4] });
    expect(s.start.length).toBe(150);
    for (let i = 0; i < 50; i++) {
      expect([...s.end.subarray(i * 3, i * 3 + 3)]).toEqual([5, 8, 0]);
      expect(s.timing[i * 2]).toBeGreaterThanOrEqual(0);
      expect(s.timing[i * 2]).toBeLessThan(1);
      expect(s.timing[i * 2 + 1]).toBeGreaterThanOrEqual(1 / 4 - 1e-6);
      expect(s.timing[i * 2 + 1]).toBeLessThanOrEqual(1 / 2 + 1e-6);
    }
  });

  it("winds a summit trail just above the surface, ending near the top", () => {
    const t = summitTrail(8, 3, 60, 0.2);
    expect(t.length).toBe(60 * 6);
    for (let i = 0; i < t.length; i += 3) expect(v3(t, i).length()).toBeCloseTo(8.2, 6);
    expect(t[t.length - 2]! / 8.2).toBeGreaterThan(0.99);
    expect(t[1]).toBeCloseTo(0, 9);
  });
});

describe("layoutConstellations", () => {
  const input = {
    categories: [
      { id: "a", order: 1 },
      { id: "b", order: 2 },
      { id: "c", order: 3 },
    ],
    skills: ["a1", "a2", "a3", "b1", "b2", "c1"].map((id) => ({ id, categoryId: id[0]! })),
    usage: new Map([
      ["a1", 3],
      ["b1", 1],
    ]),
    links: [
      { a: "a1", b: "a2", weight: 1 },
      { a: "a1", b: "b1", weight: 2 },
      { a: "a1", b: "zz", weight: 1 },
    ],
  };
  const params = { columnGap: 40, rowGap: 15, depth: 10, clusterRadius: 4, size: [1, 3] as const };

  it("places one star per skill, deterministically, sized by usage", () => {
    const l = layoutConstellations(1, input, params);
    expect(l.stars.map((s) => s.id)).toEqual(["a1", "a2", "a3", "b1", "b2", "c1"]);
    expect(layoutConstellations(1, input, params).stars).toEqual(l.stars);
    const size = (id: string) => l.stars.find((s) => s.id === id)!.size;
    expect(size("a1")).toBe(3);
    expect(size("a2")).toBe(1);
    expect(size("b1")).toBeGreaterThan(1);
  });

  it("stacks categories top to bottom, alternating sides", () => {
    const l = layoutConstellations(1, input, params);
    const [a, b, c] = ["a", "b", "c"].map((id) => l.centers.get(id)!);
    expect(a![1]).toBeGreaterThan(b![1]);
    expect(b![1]).toBeGreaterThan(c![1]);
    expect(Math.sign(a![0])).toBe(-Math.sign(b![0]));
  });

  it("keeps valid links only, inside-category links first", () => {
    const l = layoutConstellations(1, input, params);
    expect(l.linkPositions.length).toBe(2 * 6);
    expect([...l.linkInside]).toEqual([1, 1, 0, 0]);
  });
});

describe("world layout", () => {
  it("has one focus target per universe record, with unique ids and article ids", () => {
    const expected = [
      ...education.filter((e) => e.surfaces.includes("universe")).map((e) => `education:${e.id}`),
      ...experience.filter((e) => e.surfaces.includes("universe")).map((e) => `experience:${e.id}`),
      ...projects.filter((p) => p.surfaces.includes("universe")).map((p) => `project:${p.id}`),
    ];
    const ids = focusTargets.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect([...ids].sort()).toEqual([...expected].sort());
    for (const t of focusTargets) {
      expect(t.articleId).toBe(articleId(t.kind, t.recordId));
      expect(t.radius).toBeGreaterThanOrEqual(t.bodyRadius);
      expect(v3(t.approach).length()).toBeCloseTo(1, 9);
    }
  });

  it("puts each planet on its arm at its configured distance from the core", () => {
    for (const order of [1, 2, 3, 4, 5, 6]) {
      const d = v3(planetPosition(order)).distanceTo(v3(REGION_ANCHORS.projects));
      expect(d).toBeCloseTo(GALAXY.planetRadii[order - 1]!, 6);
    }
    expect(galaxyToWorld([0, 0, 0])).toEqual([...REGION_ANCHORS.projects]);
  });

  it("orders stations oldest first and keeps them near the Experience anchor", () => {
    const records = stationRecords();
    for (let i = 1; i < records.length; i++) expect(records[i]!.start >= records[i - 1]!.start).toBe(true);
    for (const r of records) expect(v3(stationPosition(r.id)).distanceTo(v3(REGION_ANCHORS.experience))).toBeLessThan(250);
    expect(() => stationPosition("nope")).toThrow();
  });

  it("shows every focus target on screen from one of its scene's landscape keyframes", () => {
    const path = buildCameraPath(scenes);
    const camera = new PerspectiveCamera(60, 1.6, 0.1, 10000);
    for (const t of focusTargets) {
      const scene = scenes.find((s) => s.id === t.sceneId)!;
      const first = keyframeIndex(t.sceneId)!;
      const count = 1 + (scene.camera?.waypoints?.length ?? 0);
      const seen = Array.from({ length: count }, (_, k) => {
        const pose = samplePose(path, first + k, 1.6, { position: new Vector3(), target: new Vector3(), hFov: 0 });
        camera.position.copy(pose.position);
        camera.fov = verticalFov(pose.hFov, 1.6);
        camera.lookAt(pose.target);
        camera.updateMatrixWorld();
        camera.updateProjectionMatrix();
        const p = v3(t.position).project(camera);
        return p.z < 1 && Math.abs(p.x) < 1 && Math.abs(p.y) < 1;
      });
      expect(seen.some(Boolean), t.id).toBe(true);
    }
  });
});

describe("focus pose", () => {
  const target = { position: [100, 20, -50] as Vec3, radius: 12, approach: [0, 0, 1] as Vec3 };
  const sample = (): PoseSample => ({ position: new Vector3(), target: new Vector3(), hFov: 0 });
  const project = (aspect: number) => {
    const pose = focusPose(target, aspect, sample());
    const camera = new PerspectiveCamera(verticalFov(pose.hFov, aspect), aspect, 0.1, 10000);
    camera.position.copy(pose.position);
    camera.lookAt(pose.target);
    camera.updateMatrixWorld();
    return { pose, ndc: v3(target.position).project(camera) };
  };

  it("approaches along the approach vector, far enough to fit the framing radius", () => {
    const { pose } = project(1.6);
    const offset = pose.position.clone().sub(v3(target.position));
    expect(offset.clone().normalize().z).toBeCloseTo(1, 9);
    expect(offset.length()).toBeGreaterThan(target.radius * FOCUS.margin);
    expect(pose.hFov).toBe(FOCUS.hFov);
  });

  it("sits right of centre in landscape and above centre in portrait", () => {
    const wide = project(1.6).ndc;
    expect(wide.x).toBeGreaterThan(0.3);
    expect(Math.abs(wide.y)).toBeLessThan(1e-6);
    const tall = project(0.46).ndc;
    expect(Math.abs(tall.x)).toBeLessThan(1e-6);
    expect(tall.y).toBeGreaterThan(0.2);
  });
});

describe("region mounting", () => {
  it("lists every region in journey order", () => {
    expect(REGION_ORDER).toEqual([
      "arrival",
      "origin",
      "education",
      "experience",
      "projects",
      "skills",
      "achievements",
      "beyond",
      "contact",
    ]);
  });

  it("mounts the active region and its neighbours, clamped to the ends", () => {
    expect(regionsToMount("arrival", { behind: 1, ahead: 1 })).toEqual(["arrival", "origin"]);
    expect(regionsToMount("projects", { behind: 1, ahead: 1 })).toEqual(["experience", "projects", "skills"]);
    expect(regionsToMount("projects", { behind: 0, ahead: 1 })).toEqual(["projects", "skills"]);
    expect(regionsToMount("contact", { behind: 1, ahead: 1 })).toEqual(["beyond", "contact"]);
    // An unknown id falls back to the start.
    expect(regionsToMount("nowhere", { behind: 0, ahead: 0 })).toEqual(["arrival"]);
  });

  it("never mounts the Arrival's distant galaxies with the project galaxy, so each tier stays within its point budget", () => {
    const GLOW_HEADROOM = 2000;
    for (const tier of ["high", "medium", "low"] as const) {
      const t = QUALITY_TIERS[tier];
      expect(t.starfieldPoints + t.galaxyPoints + GLOW_HEADROOM).toBeLessThanOrEqual(GPU_BUDGETS[tier].points);
      for (const active of REGION_ORDER) {
        const mounted = regionsToMount(active, t.mountedRegions);
        expect(mounted.includes("arrival") && mounted.includes("projects")).toBe(false);
      }
    }
  });
});
