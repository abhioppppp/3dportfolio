"use client";

import { useMemo } from "react";
import { AdditiveBlending } from "three";
import { generateGalaxy, type GalaxyParams } from "@/lib/procedural/galaxy";
import { galaxyFragmentShader, galaxyVertexShader, type GalaxyUniforms } from "@/shaders/points";
import { frameUniforms } from "@/shaders/shared";
import type { Vec3 } from "@/types/content";
import { useEnvStore } from "@/stores/env";
import { useRegion } from "../regions/Region";
import { tuple } from "./common";

export interface GalaxyPointsProps {
  seed: number;
  params: GalaxyParams;
  position: Vec3;
  rotation: readonly [number, number, number];
  /** Bounded swirl amplitude in radians (0 = still). */
  swirl?: number;
}

/** A spiral galaxy as one points draw call (docs/BLUEPRINT.md §F.2); motion is computed in the vertex shader. */
export function GalaxyPoints({ seed, params, position, rotation, swirl = 0 }: GalaxyPointsProps) {
  const { fade } = useRegion();
  const reducedMotion = useEnvStore((s) => s.reducedMotion);
  const galaxy = useMemo(() => generateGalaxy(seed, params), [seed, params]);
  const uniforms = useMemo<GalaxyUniforms>(
    () => ({
      ...frameUniforms,
      uFade: fade,
      uRadius: { value: params.radius },
      uSwirl: { value: reducedMotion ? 0 : swirl },
    }),
    [fade, params.radius, swirl, reducedMotion],
  );
  return (
    <points position={tuple(position)} rotation={[rotation[0], rotation[1], rotation[2]]} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[galaxy.positions, 3]} />
        <bufferAttribute attach="attributes-aColor" args={[galaxy.colors, 3]} />
        <bufferAttribute attach="attributes-aSize" args={[galaxy.sizes, 1]} />
      </bufferGeometry>
      <shaderMaterial
        vertexShader={galaxyVertexShader}
        fragmentShader={galaxyFragmentShader}
        args={[{ uniforms }]}
        transparent
        depthWrite={false}
        blending={AdditiveBlending}
      />
    </points>
  );
}
