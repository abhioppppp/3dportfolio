"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { AdditiveBlending, type Group } from "three";
import { colors, stellar } from "@/config/tokens";
import { QUALITY_TIERS } from "@/config/quality";
import { DISTANT_GALAXIES, REGION_ANCHORS } from "@/config/world";
import type { GalaxyParams } from "@/lib/procedural/galaxy";
import { coreRingFragmentShader, coreRingVertexShader, type CoreRingUniforms } from "@/shaders/bodies";
import type { Vec3 } from "@/types/content";
import { useEnvStore } from "@/stores/env";
import { GlowPoints, type GlowPoint } from "../objects/Bodies";
import { GalaxyPoints } from "../objects/GalaxyPoints";
import { Nebula } from "../objects/Nebula";
import { linearColor, toRgb, useRenderTier } from "../objects/common";
import { Region, useRegion } from "./Region";

const RING_RADIUS = 14;
const RING_TUBE = 0.09;
/** Angle between the two ring planes; both contain the x axis, so they cross at (±R, 0, 0). */
const RING_CROSS_ANGLE = 1.15;
/** Slow precession of the pair, radians per second (§B Scene 1). */
const PRECESSION = 0.045;
const CORE_TILT: [number, number, number] = [-0.42, 0.62, 0.18];

function CoreRing({ color, rotation }: { color: string; rotation: [number, number, number] }) {
  const { fade } = useRegion();
  const uniforms = useMemo<CoreRingUniforms>(
    () => ({ uFade: fade, uColor: { value: linearColor(color) }, uCross: { value: linearColor(stellar.F) } }),
    [fade, color],
  );
  return (
    <mesh rotation={rotation}>
      <torusGeometry args={[RING_RADIUS, RING_TUBE, 10, 320]} />
      <shaderMaterial
        vertexShader={coreRingVertexShader}
        fragmentShader={coreRingFragmentShader}
        args={[{ uniforms }]}
        transparent
        depthWrite={false}
        blending={AdditiveBlending}
      />
    </mesh>
  );
}

const CROSSINGS: GlowPoint[] = [
  { position: [RING_RADIUS, 0, 0], color: stellar.F, size: 9, pulse: [0.12, 0] },
  { position: [-RING_RADIUS, 0, 0], color: stellar.F, size: 9, pulse: [0.12, Math.PI] },
  // A faint heart between them, so the pair reads as one object.
  { position: [0, 0, 0], color: stellar.A, size: 5 },
];

/**
 * The Core (§B Scene 1): two thin interlocking rings, software engineering and AI, slowly precessing. Where they
 * cross, the light is brightest.
 */
function Core() {
  const group = useRef<Group>(null);
  const reducedMotion = useEnvStore((s) => s.reducedMotion);
  useFrame((_, delta) => {
    if (group.current && !reducedMotion) group.current.rotation.y += PRECESSION * delta;
  });
  return (
    <group rotation={CORE_TILT}>
      <group ref={group}>
        <CoreRing color={stellar.A} rotation={[0, 0, 0]} />
        <CoreRing color={colors.corona} rotation={[RING_CROSS_ANGLE, 0, 0]} />
        <GlowPoints points={CROSSINGS} />
      </group>
    </group>
  );
}

function galaxyParams(count: number, radius: number): GalaxyParams {
  return {
    count,
    radius,
    arms: 2,
    spin: 3.2 / radius,
    randomness: 0.36,
    randomnessPower: 2.2,
    thickness: 0.04,
    coreFraction: 0.2,
    size: [2.2, 7],
    // Distant: dimmer than the project galaxy.
    coreColor: toRgb(linearColor(stellar.G)).map((c) => c * 0.55) as [number, number, number],
    edgeColor: toRgb(linearColor(stellar.B)).map((c) => c * 0.4) as [number, number, number],
  };
}

function DistantGalaxies() {
  const tier = useRenderTier();
  const total = QUALITY_TIERS[tier].galaxyPoints;
  const galaxies = useMemo(
    () =>
      DISTANT_GALAXIES.map((g) => ({
        ...g,
        params: galaxyParams(Math.round(total * g.share), g.radius),
      })),
    [total],
  );
  return (
    <>
      {galaxies.map((g) => (
        <GalaxyPoints
          key={g.seed}
          seed={g.seed}
          params={g.params}
          position={g.offset as unknown as Vec3}
          rotation={g.tilt}
        />
      ))}
    </>
  );
}

export default function ArrivalRegion() {
  const tier = useRenderTier();
  const nebula = QUALITY_TIERS[tier].nebula;
  return (
    <Region id="arrival">
      <group position={REGION_ANCHORS.arrival as unknown as [number, number, number]}>
        <Core />
        <DistantGalaxies />
        <Nebula
          position={[-260, 90, -900]}
          rotation={[0.05, 0.18, 0]}
          size={[1500, 1000]}
          colorA={colors.blueGiant}
          colorB={colors.corona}
          intensity={0.14}
          seed={3.7}
          mode={nebula.mode === "live" ? nebula : { mode: "baked", size: nebula.size }}
        />
      </group>
    </Region>
  );
}
