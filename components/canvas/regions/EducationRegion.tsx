"use client";

import { useMemo } from "react";
import { DoubleSide, EdgesGeometry, IcosahedronGeometry } from "three";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { colors, stellar } from "@/config/tokens";
import { certifications, education } from "@/data";
import { onSurface } from "@/lib/content/format";
import { focusId } from "@/lib/content/ids";
import { orbitSegments, type OrbitSpec } from "@/lib/procedural/orbits";
import { EDUCATION_LAYOUT, focusTargetById, keyLightDirection } from "@/lib/world/layout";
import { planetRingFragmentShader, planetRingVertexShader, type PlanetRingUniforms } from "@/shaders/planet";
import type { Vec3 } from "@/types/content";
import { GlowPoints, LineSet, SatelliteSwarm } from "../objects/Bodies";
import { PickProxy } from "../objects/PickProxy";
import { PlanetBody } from "../objects/PlanetBody";
import { linearColor, toRgb, tuple, vec3 } from "../objects/common";
import { Region, useRegion } from "./Region";

const LIGHT = keyLightDirection("education");
const NITT = focusTargetById.get(focusId("education", "nitt-btech"))!;
const IITM = focusTargetById.get(focusId("education", "iitm-bs"))!;
const NITT_RADIUS = EDUCATION_LAYOUT["nitt-btech"].radius;
const IITM_RADIUS = EDUCATION_LAYOUT["iitm-bs"].radius;
const RING = { inner: NITT_RADIUS * 1.32, outer: NITT_RADIUS * 2.05, tilt: [1.25, 0, 0.18] as [number, number, number] };

function PlanetRing() {
  const { fade } = useRegion();
  const uniforms = useMemo<PlanetRingUniforms>(
    () => ({
      uFade: fade,
      uColor: { value: linearColor(stellar.G).multiplyScalar(0.7) },
      uLightDir: { value: vec3(LIGHT).normalize() },
      uInner: { value: RING.inner },
      uOuter: { value: RING.outer },
      uSeed: { value: 3.1 },
    }),
    [fade],
  );
  return (
    <mesh rotation={RING.tilt}>
      <ringGeometry args={[RING.inner, RING.outer, 160, 1]} />
      <shaderMaterial
        vertexShader={planetRingVertexShader}
        fragmentShader={planetRingFragmentShader}
        args={[{ uniforms }]}
        side={DoubleSide}
        transparent
        depthWrite={false}
      />
    </mesh>
  );
}

/** NIT Trichy (§B Scene 3): a solid, ringed terrestrial planet. Campus-based, physical, the primary degree. */
function CampusPlanet() {
  return (
    <>
      <PlanetBody
        position={NITT.position}
        radius={NITT_RADIUS}
        palette={["#161b22", "#4a555f", "#b3ae9f"]}
        atmosphere={stellar.A}
        lightDir={LIGHT}
        surface={{ noiseScale: 2.4, octaves: 5, seed: 11 }}
        focusId={NITT.id}
        tilt={0}
      >
        <PlanetRing />
      </PlanetBody>
      <PickProxy target={NITT} radius={NITT_RADIUS * 1.4} />
    </>
  );
}

/** Icosphere vertices and edges: a planet made of light nodes and links. */
function useLattice(radius: number) {
  return useMemo(() => {
    const ico = mergeVertices(new IcosahedronGeometry(radius, 2));
    const edges = new EdgesGeometry(ico, 0);
    const nodes = ico.getAttribute("position").array as Float32Array;
    const links = new Float32Array(edges.getAttribute("position").array);
    ico.dispose();
    edges.dispose();
    return { nodes: new Float32Array(nodes), links };
  }, [radius]);
}

const DIPLOMA_RADII = [IITM_RADIUS * 1.75, IITM_RADIUS * 2.2];
const BSC_RADIUS = IITM_RADIUS * 2.7;
const ORBIT_PLANE = { inclination: 0.32, node: 0.6 };

// Counts come from the data: one moon per completed milestone, a dashed orbit while a level is still in progress,
// one satellite per certification shown in the universe.
const MILESTONES = education.find((e) => e.id === "iitm-bs")?.milestones ?? [];
const COMPLETED = Math.min(DIPLOMA_RADII.length, MILESTONES.filter((m) => m.status === "complete").length);
const HAS_PLANNED = MILESTONES.some((m) => m.status !== "complete");
const CERTIFICATIONS = onSurface(certifications, "universe").length;

/**
 * IIT Madras BS (§B Scene 3): a lattice planet for the online programme, two completed moons for the diplomas, a
 * dashed orbit for the BSc level still in progress, and small satellites for the NPTEL results.
 */
function LatticePlanet() {
  const center = IITM.position;
  const { nodes, links } = useLattice(IITM_RADIUS);

  const nodePoints = useMemo(() => {
    const out = [];
    for (let i = 0; i < nodes.length; i += 3) {
      out.push({ position: [center[0] + nodes[i]!, center[1] + nodes[i + 1]!, center[2] + nodes[i + 2]!] as Vec3, color: stellar.A, size: 1.3 });
    }
    return out;
  }, [nodes, center]);

  const linkPositions = useMemo(() => {
    const out = new Float32Array(links.length);
    for (let i = 0; i < links.length; i += 3) {
      out[i] = links[i]! + center[0];
      out[i + 1] = links[i + 1]! + center[1];
      out[i + 2] = links[i + 2]! + center[2];
    }
    return out;
  }, [links, center]);

  const moons = useMemo<OrbitSpec[]>(() => {
    const moonColor = toRgb(linearColor("#8d96a6"));
    const satColor = toRgb(linearColor(stellar.F));
    return [
      ...Array.from({ length: COMPLETED }, (_, i) => ({
        center,
        radius: DIPLOMA_RADII[i]!,
        speed: 0.12 / (i + 1),
        phase: i * 2.4,
        ...ORBIT_PLANE,
        size: 1.7 - i * 0.2,
        color: moonColor,
      })),
      ...Array.from({ length: CERTIFICATIONS }, (_, i) => ({
        center,
        radius: IITM_RADIUS * (1.32 + i * 0.12),
        speed: 0.35 - i * 0.07,
        phase: 1 + i * 3,
        inclination: -0.9 + i * 0.4,
        node: 2.2 + i,
        size: 0.45,
        color: satColor,
        emissive: true,
      })),
    ];
  }, [center]);

  const orbitPaths = useMemo(
    () =>
      orbitSegments(Array.from({ length: COMPLETED }, (_, i) => ({ center, radius: DIPLOMA_RADII[i]!, ...ORBIT_PLANE }))),
    [center],
  );
  const plannedPath = useMemo(
    () => (HAS_PLANNED ? orbitSegments([{ center, radius: BSC_RADIUS, ...ORBIT_PLANE }], 120, true) : new Float32Array()),
    [center],
  );

  return (
    <>
      {/* A dark core hides the far side, so the lattice reads as a sphere, not a tangle. */}
      <mesh position={tuple(center)} scale={IITM_RADIUS * 0.97}>
        <icosahedronGeometry args={[1, 3]} />
        <meshBasicMaterial color={colors.void} />
      </mesh>
      <LineSet positions={linkPositions} color={stellar.A} opacity={0.55} />
      <GlowPoints points={nodePoints} />
      <LineSet positions={orbitPaths} opacity={0.28} />
      <LineSet positions={plannedPath} color={colors.corona} opacity={0.45} />
      <SatelliteSwarm orbits={moons} lightDir={LIGHT} />
      <PickProxy target={IITM} radius={IITM_RADIUS * 1.6} />
    </>
  );
}

export default function EducationRegion() {
  return (
    <Region id="education">
      <CampusPlanet />
      <LatticePlanet />
    </Region>
  );
}
