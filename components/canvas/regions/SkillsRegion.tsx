"use client";

import { useMemo } from "react";
import { stellar } from "@/config/tokens";
import { REGION_ANCHORS } from "@/config/world";
import { experience, projects, scenes, skillCategories, skills } from "@/data";
import { onSurface } from "@/lib/content/format";
import { skillLinks, skillUsage, type TechRecord } from "@/lib/content/skills";
import { layoutConstellations } from "@/lib/procedural/constellations";
import type { Vec3 } from "@/types/content";
import { GlowPoints, LineSet, type GlowPoint } from "../objects/Bodies";
import { linearColor, toRgb } from "../objects/common";
import { Region } from "./Region";

const ANCHOR = REGION_ANCHORS.skills;
/** Links across categories stay faint (output is sRGB-encoded, so 0.03 still shows): clusters read first, the web second. */
const CROSS_LINK_ALPHA = 0.03;

/** Records whose `tech` lists drive usage and links (the same ones the DOM shows on `/`). */
const RECORDS: TechRecord[] = [
  ...onSurface(projects, "universe").map((p) => ({ kind: "project" as const, id: p.id, title: p.title, tech: p.tech })),
  ...onSurface(experience, "universe").map((e) => ({ kind: "experience" as const, id: e.id, title: e.org, tech: e.tech })),
];

/** Turn the constellation plane to face the camera's approach (its keyframe position). */
const YAW = (() => {
  const cam = scenes.find((s) => s.id === "skills")?.camera?.landscape.position ?? [ANCHOR[0], ANCHOR[1], ANCHOR[2] + 1];
  return Math.atan2(cam[0] - ANCHOR[0], cam[2] - ANCHOR[2]);
})();

/**
 * Skills (§B Scene 6, MVP lite): one constellation per category. A star's size and brightness grow with the number
 * of projects and roles that list the skill (a count from the data, not a rating); two stars are joined when a
 * project or role used both. Links inside a category are brighter than links across categories.
 */
export default function SkillsRegion() {
  const layout = useMemo(() => {
    const usage = new Map([...skillUsage(RECORDS)].map(([id, list]) => [id, list.length]));
    return layoutConstellations(6, { categories: skillCategories, skills, usage, links: skillLinks(RECORDS) }, {
      columnGap: 40,
      rowGap: 15,
      depth: 10,
      clusterRadius: 4.2,
      size: [1.6, 4.6],
    });
  }, []);

  const stars = useMemo<GlowPoint[]>(() => {
    const color = linearColor(stellar.A);
    return layout.stars.map((s) => ({
      position: s.position as Vec3,
      // Unused skills (listed in the resume, in no record here) stay visible but faint.
      color: toRgb(color.clone().multiplyScalar(0.35 + 0.9 * s.brightness)),
      size: s.size,
    }));
  }, [layout]);

  const alpha = useMemo(() => layout.linkInside.map((inside) => (inside ? 1 : CROSS_LINK_ALPHA)), [layout]);

  return (
    <Region id="skills">
      <group position={[ANCHOR[0], ANCHOR[1], ANCHOR[2]]} rotation={[0, YAW, 0]}>
        <LineSet positions={layout.linkPositions} alpha={alpha} opacity={0.32} />
        <GlowPoints points={stars} />
      </group>
    </Region>
  );
}
