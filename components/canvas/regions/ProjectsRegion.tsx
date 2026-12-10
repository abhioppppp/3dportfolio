"use client";

import { useMemo } from "react";
import { AdditiveBlending, DoubleSide, Quaternion, TorusGeometry, Vector3 } from "three";
import { colors, stellar } from "@/config/tokens";
import { QUALITY_TIERS } from "@/config/quality";
import { GALAXY, REGION_ANCHORS } from "@/config/world";
import { projects } from "@/data";
import { focusId } from "@/lib/content/ids";
import type { GalaxyParams } from "@/lib/procedural/galaxy";
import { bandedOrbits, orbitSegments, type OrbitSpec } from "@/lib/procedural/orbits";
import { createRng, range } from "@/lib/procedural/random";
import { generateStream, summitTrail } from "@/lib/procedural/structures";
import { focusTargetById, param, planetLightDirection, planetPosition } from "@/lib/world/layout";
import { beamFragmentShader, beamVertexShader, type BeamUniforms } from "@/shaders/bodies";
import type { Project, Vec3 } from "@/types/content";
import { GlowPoints, LineSet, SatelliteSwarm, StreamPoints, type GlowPoint } from "../objects/Bodies";
import { GalaxyPoints } from "../objects/GalaxyPoints";
import { PickProxy } from "../objects/PickProxy";
import { PlanetBody } from "../objects/PlanetBody";
import { mergeParts, Structure } from "../objects/Structure";
import { linearColor, toRgb, tuple, useRenderTier } from "../objects/common";
import { Region, useRegion } from "./Region";

const CORE = REGION_ANCHORS.projects;
const DEFAULT_PALETTE = ["#1b1f27", "#4d5563", "#b4bccb"] as const;
const offset = (a: Vec3, b: Vec3): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

interface Placed {
  project: Project;
  position: Vec3;
  light: Vec3;
  radius: number;
  palette: readonly [string, string, string];
  atmosphere: string;
}

function place(project: Project): Placed {
  const position = planetPosition(project.order);
  return {
    project,
    position,
    light: planetLightDirection(position),
    radius: param(project.visual, "radius", 8),
    palette: project.visual.palette ?? DEFAULT_PALETTE,
    atmosphere: project.visual.atmosphere ?? stellar.A,
  };
}

const rgb = (hex: string, scale = 1) => toRgb(linearColor(hex).multiplyScalar(scale));
const MOON = rgb("#8f96a3");

/** Moons on gently tilted orbits around a planet. */
function moons(p: Placed, n: number, seed: number, first = 2): OrbitSpec[] {
  const rng = createRng(seed);
  return Array.from({ length: n }, (_, i) => ({
    center: p.position,
    radius: p.radius * (first + i * 0.45),
    speed: 0.16 / (1 + i * 0.6),
    phase: rng() * Math.PI * 2,
    inclination: range(rng, -0.35, 0.35),
    node: rng() * Math.PI * 2,
    size: p.radius * 0.11,
    color: MOON,
  }));
}

function surfaceOf(p: Project) {
  const v = p.visual;
  return {
    noiseScale: param(v, "noiseScale", 2),
    octaves: param(v, "octaves", 4),
    seed: (v.seed % 97) * 0.37,
    bands: param(v, "bands", 0),
    bandWarp: param(v, "bandWarp", 0),
    bandWave: param(v, "bandWave", 0),
    displace: param(v, "displace", 0),
    facets: param(v, "facets", 0),
    split: param(v, "split", 0),
    glow: param(v, "glow", 0),
    selfLit: param(v, "selfLit", 0),
  };
}

function Planet({ p, spin, children }: { p: Placed; spin?: number; children?: React.ReactNode }) {
  return (
    <PlanetBody
      position={p.position}
      radius={p.radius}
      palette={p.palette}
      atmosphere={p.atmosphere}
      lightDir={p.light}
      surface={surfaceOf(p.project)}
      focusId={focusId("project", p.project.id)}
      spin={spin}
    >
      {children}
    </PlanetBody>
  );
}

/**
 * Megabot (§B Scene 5): a router world. Its faceted half stands for structured storage (SQL), its clouded half for
 * the vector store, with a bright seam between them where documents are routed. An inbound stream of particles
 * (uploaded documents) flows into it; 4 moons for the 4 agents.
 */
function RouterWorld({ p }: { p: Placed }) {
  const stream = useMemo(() => {
    const away = [CORE[0] - p.position[0], 0, CORE[2] - p.position[2]];
    const len = Math.hypot(away[0]!, away[2]!) || 1;
    const out: Vec3 = [(-away[0]! / len) * 60, 18, (-away[2]! / len) * 60];
    return generateStream(p.project.visual.seed, {
      count: 260,
      sources: [offset(p.position, out), offset(p.position, [out[2] * 0.4, 30, -out[0] * 0.4])],
      sink: p.position,
      spread: 6,
      bow: 0.18,
      period: [3.5, 6],
    });
  }, [p]);
  return (
    <>
      <Planet p={p} spin={0.015} />
      <StreamPoints stream={stream} color={stellar.B} size={0.9} />
    </>
  );
}

const ENGAGEMENT = rgb(colors.corona, 1.2);
const STORY = rgb(stellar.A, 0.75);

/**
 * Annvaya (§B Scene 5): a binary system, mentor and student stars joined by a filament, with 19 satellites (user
 * stories) in 7 bands (epics); the 5 brighter ones are the engagement module built by Abhinav.
 */
function BinarySystem({ p }: { p: Placed }) {
  const v = p.project.visual;
  const separation = param(v, "separation", 22);
  const companion = param(v, "companionRadius", 4.4);
  const axis: Vec3 = [0.8, 0.15, -0.58];
  const a = offset(p.position, [(axis[0] * separation) / 2, (axis[1] * separation) / 2, (axis[2] * separation) / 2]);
  const b = offset(p.position, [(-axis[0] * separation) / 2, (-axis[1] * separation) / 2, (-axis[2] * separation) / 2]);
  const filament = useMemo(() => {
    const out: number[] = [];
    const steps = 24;
    for (let k = 0; k < steps; k++) {
      // A slight bow, so the filament reads as a bridge of light rather than a ruler line.
      const at = (t: number) => {
        const bow = Math.sin(t * Math.PI) * 2.2;
        return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + bow, a[2] + (b[2] - a[2]) * t];
      };
      out.push(...at(k / steps), ...at((k + 1) / steps));
    }
    return new Float32Array(out);
  }, [a, b]);
  const surface = surfaceOf(p.project);
  return (
    <>
      <PlanetBody
        position={a}
        radius={p.radius}
        palette={p.palette}
        atmosphere={p.atmosphere}
        lightDir={p.light}
        surface={surface}
        focusId={focusId("project", p.project.id)}
        atmosphereScale={1.35}
        atmosphereIntensity={1.4}
      />
      <PlanetBody
        position={b}
        radius={companion}
        palette={["#c2753f", "#ffd0a0", "#fff6ea"]}
        atmosphere={stellar.G}
        lightDir={p.light}
        surface={{ ...surface, seed: surface.seed + 5 }}
        focusId={focusId("project", p.project.id)}
        atmosphereScale={1.35}
        atmosphereIntensity={1.4}
      />
      <LineSet positions={filament} color={colors.corona} opacity={0.7} />
    </>
  );
}

function binarySatellites(p: Placed): OrbitSpec[] {
  const v = p.project.visual;
  const total = Math.round(param(v, "satellites", 19));
  const bands = Math.max(1, Math.round(param(v, "bands", 7)));
  const engagement = Math.round(param(v, "engagementSatellites", 5));
  const perBand = Array.from({ length: bands }, (_, i) => Math.floor(total / bands) + (i < total % bands ? 1 : 0));
  const specs = bandedOrbits(v.seed, {
    center: p.position,
    perBand,
    innerRadius: param(v, "separation", 22) / 2 + 9,
    bandGap: 3.4,
    size: [0.45, 0.7],
    speed: 0.22,
    maxInclination: 0.32,
    color: STORY,
  });
  // The engagement module: one brighter satellite in each of the outer bands, so they read as a set.
  let start = 0;
  const firsts = perBand.map((n) => {
    const i = start;
    start += n;
    return i;
  });
  for (const i of firsts.slice(-engagement)) {
    const s = specs[i];
    if (s) specs[i] = { ...s, color: ENGAGEMENT, size: 0.95, emissive: true };
  }
  return specs;
}

function Beam({ from, to, radius }: { from: Vec3; to: Vec3; radius: number }) {
  const { fade } = useRegion();
  const uniforms = useMemo<BeamUniforms>(
    () => ({ uFade: fade, uColor: { value: linearColor(stellar.F) }, uIntensity: { value: 0.22 } }),
    [fade],
  );
  const { position, quaternion, length } = useMemo(() => {
    const dir = new Vector3(to[0] - from[0], to[1] - from[1], to[2] - from[2]);
    const len = dir.length();
    dir.normalize();
    // ConeGeometry points its apex up +y; turn +y towards the source (apex at the projector).
    const q = new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), dir.clone().negate());
    const mid: Vec3 = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2, (from[2] + to[2]) / 2];
    return { position: mid, quaternion: q, length: len };
  }, [from, to]);
  return (
    <mesh position={tuple(position)} quaternion={quaternion}>
      <coneGeometry args={[radius, length, 40, 1, true]} />
      <shaderMaterial
        vertexShader={beamVertexShader}
        fragmentShader={beamFragmentShader}
        args={[{ uniforms }]}
        side={DoubleSide}
        transparent
        depthWrite={false}
        blending={AdditiveBlending}
      />
    </mesh>
  );
}

/**
 * Cinema Demand (§B Scene 5): a banded gas giant whose bands ripple with a seasonal wave (time-series forecasting),
 * lit by a projector beam; 3 moons for the forecast, explanation and recommendation agents.
 */
function GasGiant({ p }: { p: Placed }) {
  const projector = useMemo<Vec3>(() => offset(p.position, [-p.radius * 4.2, p.radius * 1.6, p.radius * 2.4]), [p]);
  return (
    <>
      <Planet p={p} spin={0.03} />
      {param(p.project.visual, "beam", 0) > 0 && (
        <>
          <Beam from={projector} to={p.position} radius={p.radius * 1.05} />
          <GlowPoints points={[{ position: projector, color: stellar.F, size: 2.6 }]} />
        </>
      )}
    </>
  );
}

/** Convergent tracks: circles of different radii and tilts that all pass through one point on the x axis. */
function trackShapes(p: Placed) {
  const n = Math.round(param(p.project.visual, "tracks", 3));
  const meet = p.radius * 2.9;
  const tilts = [0, 0.55, -0.55, 0.3, -0.3];
  return Array.from({ length: n }, (_, i) => {
    const radius = meet * (0.68 + i * 0.13);
    return { center: p.position, radius, offset: meet - radius, inclination: tilts[i] ?? 0, node: 0.4 };
  });
}

/**
 * Smart MCQ Solver (§B Scene 5): three orbital tracks (TF-IDF, Word2Vec + MLP, BERT) that converge on one bright
 * point: three approaches, one ranking. A probe on each track reaches the point at the same moment.
 */
function ConvergentTracks({ p }: { p: Placed }) {
  const shapes = useMemo(() => trackShapes(p), [p]);
  const paths = useMemo(() => orbitSegments(shapes, 128), [shapes]);
  const meet = useMemo(() => {
    const s = shapes[0]!;
    const cn = Math.cos(s.node);
    const sn = Math.sin(s.node);
    const x = s.radius + s.offset;
    return offset(p.position, [x * cn, 0, -x * sn]);
  }, [shapes, p]);
  return (
    <>
      <Planet p={p} />
      <LineSet positions={paths} opacity={0.4} />
      <GlowPoints points={[{ position: meet, color: colors.corona, size: 4.5, pulse: [0.15, 0] }]} />
    </>
  );
}

function trackProbes(p: Placed): OrbitSpec[] {
  // Same angular speed and phase: all three pass the meeting point together.
  return trackShapes(p).map((s) => ({ ...s, speed: 0.18, phase: 0.6, size: 0.55, color: rgb(colors.corona), emissive: true }));
}

/** Marketplace (§B Scene 5): a faceted trading-post world with a docking ring and cargo pods. */
function TradingPost({ p }: { p: Placed }) {
  const ring = useMemo(
    () => mergeParts([{ geometry: new TorusGeometry(p.radius * 1.75, p.radius * 0.07, 6, 72), rotation: [Math.PI / 2 + 0.3, 0, 0.12] }]),
    [p.radius],
  );
  return (
    <>
      <Planet p={p} spin={0.02} />
      <Structure geometry={ring} position={p.position} color="#8a8170" lightDir={p.light} />
    </>
  );
}

function cargoPods(p: Placed, fraction: number): OrbitSpec[] {
  const rng = createRng(p.project.visual.seed + 1);
  const n = Math.max(4, Math.round(param(p.project.visual, "pods", 14) * fraction));
  return Array.from({ length: n }, () => ({
    center: p.position,
    radius: p.radius * range(rng, 1.25, 1.7),
    speed: range(rng, 0.12, 0.3) * (rng() < 0.5 ? -1 : 1),
    phase: rng() * Math.PI * 2,
    inclination: 0.3 + range(rng, -0.12, 0.12),
    node: range(rng, -0.1, 0.1),
    size: p.radius * 0.07,
    color: rgb("#c9b48a"),
  }));
}

/** Trekking (§B Scene 5): a rocky world with displaced mountains and a trail winding up to a summit beacon. */
function TerrainWorld({ p }: { p: Placed }) {
  const lift = param(p.project.visual, "displace", 1.2) * 2.1;
  const trail = useMemo(() => {
    const local = summitTrail(p.radius, param(p.project.visual, "trailTurns", 3), 220, lift);
    for (let i = 0; i < local.length; i += 3) {
      local[i] = local[i]! + p.position[0];
      local[i + 1] = local[i + 1]! + p.position[1];
      local[i + 2] = local[i + 2]! + p.position[2];
    }
    return local;
  }, [p, lift]);
  const summit: GlowPoint[] = useMemo(
    () => [{ position: offset(p.position, [0, p.radius + lift + 0.6, 0]), color: colors.corona, size: 3.2, pulse: [0.3, 0] }],
    [p, lift],
  );
  return (
    <>
      {/* No spin and no tilt, so the trail and the summit stay on the terrain. */}
      <PlanetBody
        position={p.position}
        radius={p.radius}
        palette={p.palette}
        atmosphere={p.atmosphere}
        lightDir={p.light}
        surface={surfaceOf(p.project)}
        focusId={focusId("project", p.project.id)}
        spin={0}
        tilt={0}
      />
      <LineSet positions={trail} color={colors.corona} opacity={0.55} />
      <GlowPoints points={summit} />
    </>
  );
}

const IDENTITIES: Partial<Record<Project["visual"]["archetype"], (props: { p: Placed }) => React.JSX.Element>> = {
  "router-world": RouterWorld,
  "binary-system": BinarySystem,
  "gas-giant": GasGiant,
  "convergent-tracks": ConvergentTracks,
  "trading-post": TradingPost,
  "terrain-world": TerrainWorld,
};

function pickRadius(p: Placed): number {
  return p.project.visual.archetype === "binary-system" ? param(p.project.visual, "separation", 22) / 2 + 7 : p.radius * 1.7;
}

function galaxyParams(count: number): GalaxyParams {
  return {
    count,
    radius: GALAXY.radius,
    arms: GALAXY.arms,
    spin: GALAXY.spin,
    randomness: GALAXY.randomness,
    randomnessPower: GALAXY.randomnessPower,
    thickness: GALAXY.thickness,
    coreFraction: GALAXY.coreFraction,
    size: GALAXY.size,
    coreColor: rgb(stellar.G, 0.9),
    edgeColor: rgb(stellar.B, 0.55),
    exposure: GALAXY.exposure * (GALAXY.referenceCount / Math.max(1, count)) ** GALAXY.exposureFalloff,
  };
}

const PLACED: Placed[] = [...projects]
  .filter((p) => p.surfaces.includes("universe"))
  .sort((a, b) => a.order - b.order)
  .map(place);

export default function ProjectsRegion() {
  const tier = useRenderTier();
  const settings = QUALITY_TIERS[tier];
  const params = useMemo(() => galaxyParams(settings.galaxyPoints), [settings.galaxyPoints]);
  const satellites = useMemo(
    () =>
      PLACED.flatMap((p) => {
        const v = p.project.visual;
        switch (v.archetype) {
          case "router-world":
          case "gas-giant":
            return moons(p, Math.round(param(v, "moons", 3)), v.seed, v.archetype === "gas-giant" ? 1.9 : 2.1);
          case "binary-system":
            return binarySatellites(p);
          case "convergent-tracks":
            return trackProbes(p);
          default:
            return [];
        }
      }),
    [],
  );
  const pods = useMemo(
    () => PLACED.filter((p) => p.project.visual.archetype === "trading-post").flatMap((p) => cargoPods(p, settings.instanceFraction)),
    [settings.instanceFraction],
  );
  const coreGlow = useMemo<GlowPoint[]>(
    () => [
      { position: CORE, color: stellar.G, size: 70 },
      { position: CORE, color: stellar.K, size: 26 },
    ],
    [],
  );

  return (
    <Region id="projects">
      <GalaxyPoints seed={GALAXY.seed} params={params} position={CORE} rotation={GALAXY.tilt} swirl={GALAXY.swirl} />
      <GlowPoints points={coreGlow} />
      {PLACED.map((p) => {
        const Identity = IDENTITIES[p.project.visual.archetype];
        const target = focusTargetById.get(focusId("project", p.project.id));
        return (
          <group key={p.project.id}>
            {Identity ? <Identity p={p} /> : <Planet p={p} />}
            {target && <PickProxy target={target} radius={pickRadius(p)} />}
          </group>
        );
      })}
      <SatelliteSwarm orbits={satellites} lightPos={CORE} />
      <SatelliteSwarm orbits={pods} shape="box" lightPos={CORE} />
    </Region>
  );
}
