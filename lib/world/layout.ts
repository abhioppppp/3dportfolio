import { Euler, Vector3 } from "three";
import { GALAXY, KEY_LIGHTS, REGION_ANCHORS, type RegionId } from "@/config/world";
import { achievements, certifications, education, experience, integrations, leadership, projects, scenes } from "@/data";
import { armPoint } from "@/lib/procedural/galaxy";
import { onSurface } from "@/lib/content/format";
import { articleId, focusId, type FocusKind, type PlateGroup } from "@/lib/content/ids";
import type { Experience, Project, Vec3 } from "@/types/content";

/**
 * Where things are in the universe (docs/BLUEPRINT.md §B.0): pure functions from data to world positions. The 3D
 * regions draw objects here, and the focus camera frames the same positions, so a selectable object and its pick
 * proxy and focus pose can never disagree.
 */

export interface FocusTarget {
  /** `focusId(kind, recordId)`. */
  id: string;
  kind: FocusKind;
  recordId: string;
  sceneId: RegionId;
  /** Name for buttons and labels ("NIT Trichy", "Sciera", "Megabot"). */
  label: string;
  position: Vec3;
  /** Radius that framing keeps in view: the body plus its rings, moons or modules. */
  radius: number;
  /** Radius of the body itself: focus brackets and labels sit around this. */
  bodyRadius: number;
  /** Unit vector from the object towards where the camera approaches from. */
  approach: Vec3;
  /** The `<article>` rendering this record. */
  articleId: string;
}

const add = (a: Vec3, b: Vec3): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

/** Unit vector from `from` to `to`. */
export function direction(from: Vec3, to: Vec3): Vec3 {
  const v = new Vector3(to[0] - from[0], to[1] - from[1], to[2] - from[2]).normalize();
  return [v.x, v.y, v.z];
}

export function normalize(v: Vec3): Vec3 {
  const n = new Vector3(...v).normalize();
  return [n.x, n.y, n.z];
}

/** Reads a numeric visual parameter with a default. */
export function param(visual: { params: Record<string, number> }, key: string, fallback: number): number {
  const v = visual.params[key];
  return typeof v === "number" && Number.isFinite(v) ? v : fallback;
}

function sceneCameraPosition(id: RegionId): Vec3 {
  const pose = scenes.find((s) => s.id === id)?.camera?.landscape;
  if (!pose) throw new Error(`Scene ${id} has no camera keyframe`);
  return pose.position;
}

export const keyLightDirection = (id: RegionId): Vec3 => normalize(KEY_LIGHTS[id].direction);

// Education (§B Scene 3): the campus planet and the online lattice planet.
export const EDUCATION_LAYOUT = {
  "nitt-btech": { offset: [-34, -6, 8] as Vec3, radius: 15, frame: 30 },
  "iitm-bs": { offset: [40, 10, -34] as Vec3, radius: 11, frame: 31 },
} as const;

// Experience (§B Scene 4): stations along the route, oldest first, then the upcoming beacon.
export const STATION_LAYOUT: Record<string, { offset: Vec3; frame: number }> = {
  assure: { offset: [-118, 8, 62], frame: 17 },
  sciera: { offset: [-38, -4, 14], frame: 20 },
  genworx: { offset: [44, 6, -34], frame: 19 },
  qualcomm: { offset: [128, 18, -86], frame: 13 },
};

/** Galaxy plane rotation shared by the point cloud and the planets on it. */
export const galaxyEuler = () => new Euler(GALAXY.tilt[0], GALAXY.tilt[1], GALAXY.tilt[2], "XYZ");

/** A point in the galaxy's local frame, in world space. */
export function galaxyToWorld(local: Vec3): Vec3 {
  const v = new Vector3(...local).applyEuler(galaxyEuler());
  return add(REGION_ANCHORS.projects, [v.x, v.y, v.z]);
}

const sortedProjects = (): Project[] => [...projects].sort((a, b) => a.order - b.order);

/** Planet centre in world space: placement order picks the distance from the core, arms take turns. */
export function planetPosition(order: number): Vec3 {
  const r = GALAXY.planetRadii[Math.min(order, GALAXY.planetRadii.length) - 1]!;
  return galaxyToWorld(armPoint(GALAXY, (order - 1) % GALAXY.arms, r));
}

/** Framing radius: the body plus whatever orbits it. */
export function projectFrameRadius(p: Project): number {
  const r = param(p.visual, "radius", 8);
  switch (p.visual.archetype) {
    case "binary-system":
      return param(p.visual, "separation", 22) * 0.5 + 34;
    case "convergent-tracks":
      return r * 3.4;
    case "gas-giant":
      return r * 2.4;
    default:
      return r * 2.6;
  }
}

/** Key light for a galaxy planet: from the galactic core, lifted a little so the terminator reads. */
export function planetLightDirection(position: Vec3): Vec3 {
  const toCore = direction(position, REGION_ANCHORS.projects);
  return normalize([toCore[0], toCore[1] + 0.45, toCore[2]]);
}

function target(kind: FocusKind, recordId: string, rest: Omit<FocusTarget, "id" | "kind" | "recordId" | "articleId">): FocusTarget {
  return { id: focusId(kind, recordId), kind, recordId, articleId: articleId(kind, recordId), ...rest };
}

function educationTargets(): FocusTarget[] {
  const cam = sceneCameraPosition("education");
  return education
    .filter((e) => e.surfaces.includes("universe") && e.id in EDUCATION_LAYOUT)
    .map((e) => {
      const l = EDUCATION_LAYOUT[e.id as keyof typeof EDUCATION_LAYOUT];
      const position = add(REGION_ANCHORS.education, l.offset);
      return target("education", e.id, {
        sceneId: "education",
        label: e.shortName,
        position,
        radius: l.frame,
        bodyRadius: l.radius,
        approach: direction(position, cam),
      });
    });
}

/** Stations in route order: oldest first. */
export function stationRecords(): Experience[] {
  return [...experience]
    .filter((e) => e.surfaces.includes("universe") && e.id in STATION_LAYOUT)
    .sort((a, b) => (a.start < b.start ? -1 : 1));
}

export function stationPosition(id: string): Vec3 {
  const l = STATION_LAYOUT[id];
  if (!l) throw new Error(`No station layout for ${id}`);
  return add(REGION_ANCHORS.experience, l.offset);
}

function experienceTargets(): FocusTarget[] {
  const cam = sceneCameraPosition("experience");
  // Section order (newest first), so Previous / Next follow the page.
  return experience.filter((e) => e.surfaces.includes("universe") && e.id in STATION_LAYOUT).map((e) => {
    const position = stationPosition(e.id);
    return target("experience", e.id, {
      sceneId: "experience",
      label: e.shortOrg,
      position,
      radius: STATION_LAYOUT[e.id]!.frame,
      bodyRadius: STATION_LAYOUT[e.id]!.frame * 0.62,
      approach: direction(position, cam),
    });
  });
}

function projectTargets(): FocusTarget[] {
  const cam = sceneCameraPosition("projects");
  return sortedProjects()
    .filter((p) => p.surfaces.includes("universe"))
    .map((p) => {
      const position = planetPosition(p.order);
      return target("project", p.id, {
        sceneId: "projects",
        label: p.title,
        position,
        radius: projectFrameRadius(p),
        bodyRadius:
          p.visual.archetype === "binary-system"
            ? param(p.visual, "separation", 22) / 2 + param(p.visual, "radius", 6)
            : param(p.visual, "radius", 8),
        approach: direction(position, cam),
      });
    });
}

/** Every selectable object, in scene order and then in the order its section lists it. */
export function buildFocusTargets(): FocusTarget[] {
  return [...educationTargets(), ...experienceTargets(), ...projectTargets()];
}

export const focusTargets: readonly FocusTarget[] = buildFocusTargets();
export const focusTargetById: ReadonlyMap<string, FocusTarget> = new Map(focusTargets.map((t) => [t.id, t]));

/** One survey plate on the Achievements observatory ring (§B Scene 7). Decorative: its text lives in the DOM. */
export interface SurveyPlate {
  id: string;
  group: PlateGroup;
  label: string;
}

const PLATE_GROUP_ORDER: readonly PlateGroup[] = ["academic", "competitive", "service", "leadership"];

/**
 * The plates, from data, grouped in ring order: academic results (certifications and grades shown on `/`), LeetCode,
 * service, then the leadership roles (a second arc). Changing the data changes the ring.
 */
export function surveyPlates(): SurveyPlate[] {
  const plates: SurveyPlate[] = [
    ...onSurface(certifications, "universe").map((c) => ({ id: `certification-${c.id}`, group: "academic" as const, label: c.title })),
    ...onSurface(education, "universe")
      .filter((e) => e.grade)
      .map((e) => ({ id: `grade-${e.id}`, group: "academic" as const, label: `${e.shortName}, ${e.grade}` })),
    { id: "leetcode", group: "competitive", label: "LeetCode" },
    // Achievement kinds are plate groups.
    ...onSurface(achievements, "universe").map((a) => ({ id: `achievement-${a.id}`, group: a.kind, label: a.title })),
    ...onSurface(leadership, "universe").map((l) => ({ id: `leadership-${l.id}`, group: "leadership" as const, label: l.role })),
  ];
  return PLATE_GROUP_ORDER.flatMap((g) => plates.filter((p) => p.group === g));
}

/** GitHub beacons on the ring: one per featured repository (§H.3; none until the owner picks them). */
export const githubBeaconCount = (): number => integrations.github.featuredRepos.length;
