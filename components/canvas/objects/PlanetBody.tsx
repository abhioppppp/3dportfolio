"use client";

import { useMemo, useRef, type ReactNode } from "react";
import { useFrame } from "@react-three/fiber";
import { AdditiveBlending, BackSide, type Mesh } from "three";
import { QUALITY_TIERS } from "@/config/quality";
import {
  atmosphereFragmentShader,
  atmosphereVertexShader,
  planetFragmentShader,
  planetVertexShader,
  type AtmosphereUniforms,
  type PlanetUniforms,
} from "@/shaders/planet";
import { frameUniforms } from "@/shaders/shared";
import type { Vec3 } from "@/types/content";
import { useEnvStore } from "@/stores/env";
import { useRegion } from "../regions/Region";
import { linearColor, planetSphere, tuple, useHighlight, useRenderTier, vec3 } from "./common";

export interface SurfaceParams {
  noiseScale: number;
  octaves: number;
  seed: number;
  bands: number;
  bandWarp: number;
  bandWave: number;
  displace: number;
  facets: number;
  split: number;
  glow: number;
  selfLit: number;
}

const DEFAULT_SURFACE: SurfaceParams = {
  noiseScale: 2,
  octaves: 4,
  seed: 0,
  bands: 0,
  bandWarp: 0,
  bandWave: 0,
  displace: 0,
  facets: 0,
  split: 0,
  glow: 0,
  selfLit: 0,
};

export interface PlanetBodyProps {
  position: Vec3;
  radius: number;
  /** Dark → light surface colours ("#rrggbb"). */
  palette: readonly [string, string, string];
  atmosphere: string;
  /** World-space direction towards the key light. */
  lightDir: Vec3;
  surface?: Partial<SurfaceParams>;
  /** Shell radius ÷ body radius. */
  atmosphereScale?: number;
  atmosphereIntensity?: number;
  /** Axial spin, radians per second (frozen under reduced motion). */
  spin?: number;
  /** Axial tilt (radians about z). */
  tilt?: number;
  /** Selectable object id: drives the highlight. */
  focusId?: string;
  /** Things in the planet's frame (rings), positioned relative to its centre. */
  children?: ReactNode;
}

/**
 * A planet (docs/BLUEPRINT.md §F.2): the shared sphere at the tier's level of detail with the one planet shader,
 * plus an additive atmosphere shell on its back faces. Identity comes from uniforms only.
 */
export function PlanetBody({
  position,
  radius,
  palette,
  atmosphere,
  lightDir,
  surface,
  atmosphereScale = 1.14,
  atmosphereIntensity = 1.1,
  spin = 0.02,
  tilt = 0.25,
  focusId,
  children,
}: PlanetBodyProps) {
  const { fade } = useRegion();
  const tier = useRenderTier();
  const reducedMotion = useEnvStore((s) => s.reducedMotion);
  const body = useRef<Mesh>(null);
  const s = { ...DEFAULT_SURFACE, ...surface };

  const uniforms = useMemo<PlanetUniforms>(
    () => ({
      uTime: frameUniforms.uTime,
      uFade: fade,
      uColorA: { value: linearColor(palette[0]) },
      uColorB: { value: linearColor(palette[1]) },
      uColorC: { value: linearColor(palette[2]) },
      uAtmosphere: { value: linearColor(atmosphere) },
      uLightDir: { value: vec3(lightDir).normalize() },
      uNoiseScale: { value: s.noiseScale },
      // Lower tiers drop an octave per LOD step (§L.2 shader complexity).
      uOctaves: { value: Math.max(1, s.octaves - QUALITY_TIERS[tier].planetLodBias) },
      uSeed: { value: s.seed },
      uBands: { value: s.bands },
      uBandWarp: { value: s.bandWarp },
      uBandWave: { value: s.bandWave },
      uDisplace: { value: s.displace },
      uFacets: { value: s.facets },
      uSplit: { value: s.split },
      uGlow: { value: s.glow },
      uSelfLit: { value: s.selfLit },
      uHighlight: { value: 0 },
    }),
    // Planet identity is fixed per mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [fade, tier],
  );

  const atmosphereUniforms = useMemo<AtmosphereUniforms>(
    () => ({
      uFade: fade,
      uColor: { value: linearColor(atmosphere) },
      uLightDir: { value: vec3(lightDir).normalize() },
      uEdge: { value: Math.sqrt(1 - 1 / (atmosphereScale * atmosphereScale)) },
      uIntensity: { value: atmosphereIntensity },
      uSelfLit: { value: s.selfLit },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [fade],
  );

  useHighlight(focusId, uniforms.uHighlight);

  useFrame((_, delta) => {
    if (body.current && !reducedMotion && spin !== 0) body.current.rotation.y += spin * delta;
  });

  const geometry = planetSphere(QUALITY_TIERS[tier].planetLodBias);
  return (
    <group position={tuple(position)}>
      <group rotation={[0, 0, tilt]}>
        {/* Displaced terrain reaches past the shared unit sphere's bounds, so it opts out of culling (§N.4). */}
        <mesh ref={body} geometry={geometry} scale={radius} frustumCulled={s.displace === 0}>
          <shaderMaterial
            vertexShader={planetVertexShader}
            fragmentShader={planetFragmentShader}
            args={[{ uniforms }]}
          />
        </mesh>
        {children}
      </group>
      <mesh geometry={geometry} scale={radius * atmosphereScale}>
        <shaderMaterial
          vertexShader={atmosphereVertexShader}
          fragmentShader={atmosphereFragmentShader}
          args={[{ uniforms: atmosphereUniforms }]}
          side={BackSide}
          transparent
          depthWrite={false}
          blending={AdditiveBlending}
        />
      </mesh>
    </group>
  );
}
