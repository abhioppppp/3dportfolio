"use client";

import { lazy, Suspense, useMemo, type ComponentType, type LazyExoticComponent } from "react";
import { useFrame } from "@react-three/fiber";
import { QUALITY_TIERS, type RenderTier } from "@/config/quality";
import { STARFIELD, type RegionId } from "@/config/world";
import { regionsToMount } from "@/lib/world/regions";
import { frameUniforms } from "@/shaders/shared";
import { useJourneyStore } from "@/stores/journey";
import ArrivalRegion from "./ArrivalRegion";

/**
 * Region mounting (docs/BLUEPRINT.md §F.5, §D.7). The Arrival ships with the engine chunk; every later region is its
 * own lazily loaded chunk. Mounted: the active scene's region and its neighbours (per tier, §L.2); the rest are
 * unmounted, which disposes their geometries and materials.
 */
const REGION_COMPONENTS: Record<RegionId, ComponentType | LazyExoticComponent<ComponentType>> = {
  arrival: ArrivalRegion,
  origin: lazy(() => import("./OriginRegion")),
  education: lazy(() => import("./EducationRegion")),
  experience: lazy(() => import("./ExperienceRegion")),
  projects: lazy(() => import("./ProjectsRegion")),
  skills: lazy(() => import("./SkillsRegion")),
  achievements: lazy(() => import("./AchievementsRegion")),
  beyond: lazy(() => import("./BeyondRegion")),
  contact: lazy(() => import("./ContactRegion")),
};

/** Writes the shared per-frame uniforms once, before any region draws. */
export function FrameUniforms({ twinkle }: { twinkle: boolean }) {
  useFrame(({ clock, size, viewport }) => {
    // Under reduced motion time stands still, so ambient shader motion stops with it (§M.5).
    if (twinkle) frameUniforms.uTime.value = clock.elapsedTime;
    frameUniforms.uScale.value = (size.height * viewport.dpr) / 2;
    frameUniforms.uMaxSize.value = STARFIELD.maxPointSizePx * viewport.dpr;
  }, -2);
  return null;
}

export function Regions({ tier }: { tier: RenderTier }) {
  const active = useJourneyStore((s) => s.activeSceneId);
  const window = QUALITY_TIERS[tier].mountedRegions;
  const mounted = useMemo(() => regionsToMount(active, window), [active, window]);
  return (
    <>
      {mounted.map((id) => {
        const Component = REGION_COMPONENTS[id];
        return (
          <Suspense key={id} fallback={null}>
            <Component />
          </Suspense>
        );
      })}
    </>
  );
}
