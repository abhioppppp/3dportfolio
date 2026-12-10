"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import {
  BoxGeometry,
  Color,
  CylinderGeometry,
  Matrix4,
  SphereGeometry,
  TorusGeometry,
  type Group,
  type InstancedMesh,
} from "three";
import { colors, stellar } from "@/config/tokens";
import { QUALITY_TIERS } from "@/config/quality";
import { focusId } from "@/lib/content/ids";
import { createRng } from "@/lib/procedural/random";
import { generateLattice, generateStream } from "@/lib/procedural/structures";
import { focusTargetById, keyLightDirection, param, stationPosition, stationRecords } from "@/lib/world/layout";
import { solidFragmentShader, solidVertexShader } from "@/shaders/bodies";
import type { Experience, Vec3 } from "@/types/content";
import { useEnvStore } from "@/stores/env";
import { GlowPoints, LineSet, StreamPoints } from "../objects/Bodies";
import { PickProxy } from "../objects/PickProxy";
import { mergeParts, Structure, useSolidUniforms, type Part } from "../objects/Structure";
import { useRenderTier } from "../objects/common";
import { Region } from "./Region";

const LIGHT = keyLightDirection("experience");
const HULL = "#7d8696";
const PANEL = "#3a4252";
const targetOf = (id: string) => focusTargetById.get(focusId("experience", id))!;

/** Slow ambient spin for a station part (frozen under reduced motion). */
function useSpin(speed: number) {
  const ref = useRef<Group>(null);
  const reducedMotion = useEnvStore((s) => s.reducedMotion);
  useFrame((_, delta) => {
    if (ref.current && !reducedMotion) ref.current.rotation.y += speed * delta;
  });
  return ref;
}

/**
 * Assure eServices (§B Scene 4): an observation station whose flat panels carry abstract chart glyphs, for the
 * dashboards built there.
 */
function ObservationStation({ e }: { e: Experience }) {
  const position = stationPosition(e.id);
  const target = targetOf(e.id);
  const panels = Math.round(param(e.visual, "panels", 3));
  const spin = useSpin(0.03);

  const { hull, glyphs } = useMemo(() => {
    const rng = createRng(e.visual.seed);
    const hullParts: Part[] = [
      { geometry: new CylinderGeometry(2.6, 2.6, 7, 16), position: [0, 0, 0] },
      { geometry: new CylinderGeometry(0.18, 0.18, 7, 6), position: [0, 7, 0] },
      { geometry: new TorusGeometry(7.5, 0.32, 6, 48), rotation: [Math.PI / 2, 0, 0] },
    ];
    const glyphParts: Part[] = [];
    for (let k = 0; k < panels; k++) {
      const a = (k / panels) * Math.PI * 2;
      const out: Vec3 = [Math.cos(a), 0, Math.sin(a)];
      const rotY = -a + Math.PI / 2;
      // Spoke from the hub to the ring. A box's long z axis turned by θ about y points along (sin θ, 0, cos θ).
      hullParts.push({ geometry: new BoxGeometry(0.4, 0.4, 5), position: [out[0] * 5, 0, out[2] * 5], rotation: [0, rotY, 0] });
      // Panel: thin slab outside the ring, tilted back a little, facing outward.
      const panelCenter: Vec3 = [out[0] * 10.5, 0.6, out[2] * 10.5];
      hullParts.push({ geometry: new BoxGeometry(7.4, 4.8, 0.22), position: panelCenter, rotation: [-0.18, rotY, 0] });
      // Bar-chart glyph on the panel's outer face: six bars of seeded heights.
      for (let b = 0; b < 6; b++) {
        const h = 0.6 + rng() * 3;
        const along = -2.6 + b * 1.04;
        glyphParts.push({
          geometry: new BoxGeometry(0.62, h, 0.08),
          position: [
            panelCenter[0] + out[0] * 0.2 + Math.cos(rotY) * along,
            panelCenter[1] - 2 + h / 2 + 0.25,
            panelCenter[2] + out[2] * 0.2 - Math.sin(rotY) * along,
          ],
          rotation: [-0.18, rotY, 0],
        });
      }
    }
    return { hull: mergeParts(hullParts), glyphs: mergeParts(glyphParts) };
  }, [e.visual.seed, panels]);

  return (
    <group>
      <group ref={spin} position={[position[0], position[1], position[2]]}>
        <Structure geometry={hull} position={[0, 0, 0]} color={HULL} lightDir={LIGHT} focusId={target.id} />
        <Structure geometry={glyphs} position={[0, 0, 0]} color={PANEL} emissive={colors.blueGiant} lightDir={LIGHT} />
      </group>
      <PickProxy target={target} radius={13} />
    </group>
  );
}

const MODULE_SIZE = 2.1;
const MODULE_SPACING = 2.9;

/**
 * Sciera (§B Scene 4): a lattice of 100+ instanced modules with the 4 core modules lit, and an older section
 * dimmed for the migration from PHP to Node.js/Express.js and MongoDB. The count drawn follows the tier (§L.8).
 */
function ModularLattice({ e }: { e: Experience }) {
  const position = stationPosition(e.id);
  const target = targetOf(e.id);
  const tier = useRenderTier();
  const count = Math.round(param(e.visual, "modules", 100) * QUALITY_TIERS[tier].instanceFraction);
  const coreCount = Math.round(param(e.visual, "coreModules", 4));
  const lattice = useMemo(
    () =>
      generateLattice(e.visual.seed, {
        count,
        core: coreCount,
        spacing: MODULE_SPACING,
        extent: [5.2, 3.2, 3.6],
        legacyBelow: -0.35,
      }),
    [e.visual.seed, count, coreCount],
  );
  const modules = useRef<InstancedMesh>(null);
  const cores = useRef<InstancedMesh>(null);
  const moduleUniforms = useSolidUniforms({ color: HULL, lightDir: LIGHT, focusId: target.id });
  const coreUniforms = useSolidUniforms({ color: "#2a2018", emissive: colors.corona, lightDir: LIGHT });
  const spin = useSpin(0.02);

  useLayoutEffect(() => {
    const m = modules.current;
    const c = cores.current;
    if (!m || !c) return;
    const coreSet = new Set(lattice.core);
    const matrix = new Matrix4();
    const legacy = new Color(0.32, 0.33, 0.36);
    const current = new Color(1, 1, 1);
    let mi = 0;
    let ci = 0;
    for (let i = 0; i < lattice.count; i++) {
      matrix.makeTranslation(lattice.positions[i * 3]!, lattice.positions[i * 3 + 1]!, lattice.positions[i * 3 + 2]!);
      if (coreSet.has(i)) {
        c.setMatrixAt(ci++, matrix);
      } else {
        m.setMatrixAt(mi, matrix);
        m.setColorAt(mi++, lattice.legacy[i] ? legacy : current);
      }
    }
    m.count = mi;
    c.count = ci;
    m.instanceMatrix.needsUpdate = true;
    c.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
    m.computeBoundingSphere();
    c.computeBoundingSphere();
  }, [lattice]);

  return (
    <group>
      <group ref={spin} position={[position[0], position[1], position[2]]}>
        <instancedMesh key={`m-${lattice.count}`} ref={modules} args={[undefined, undefined, lattice.count]}>
          <boxGeometry args={[MODULE_SIZE, MODULE_SIZE, MODULE_SIZE]} />
          <shaderMaterial vertexShader={solidVertexShader} fragmentShader={solidFragmentShader} args={[{ uniforms: moduleUniforms }]} />
          {/* Allocates instanceColor so the shader compiles with per-instance tint from the start. */}
          <instancedBufferAttribute attach="instanceColor" args={[new Float32Array(lattice.count * 3).fill(1), 3]} />
        </instancedMesh>
        <instancedMesh key={`c-${coreCount}`} ref={cores} args={[undefined, undefined, Math.max(1, coreCount)]}>
          <boxGeometry args={[MODULE_SIZE * 1.08, MODULE_SIZE * 1.08, MODULE_SIZE * 1.08]} />
          <shaderMaterial vertexShader={solidVertexShader} fragmentShader={solidFragmentShader} args={[{ uniforms: coreUniforms }]} />
        </instancedMesh>
        <LineSet positions={lattice.struts} opacity={0.18} />
      </group>
      <PickProxy target={target} radius={16} />
    </group>
  );
}

/**
 * Genworx.ai (§B Scene 4): a hub with docked agent modules and data streams flowing into its core, for agentic AI
 * and RAG work.
 */
function AgentHub({ e }: { e: Experience }) {
  const position = stationPosition(e.id);
  const target = targetOf(e.id);
  const agents = Math.round(param(e.visual, "agents", 6));
  const spin = useSpin(0.05);

  const { hull, docks, stream, dockPoints } = useMemo(() => {
    const ring = 9;
    const hullParts: Part[] = [
      { geometry: new TorusGeometry(ring, 0.55, 8, 64), rotation: [Math.PI / 2, 0, 0] },
      { geometry: new CylinderGeometry(0.3, 0.3, ring * 2, 6), rotation: [0, 0, Math.PI / 2] },
      { geometry: new CylinderGeometry(0.3, 0.3, ring * 2, 6), rotation: [Math.PI / 2, 0, 0] },
      { geometry: new SphereGeometry(2.4, 16, 12) },
    ];
    const dockParts: Part[] = [];
    const sources: Vec3[] = [];
    for (let k = 0; k < agents; k++) {
      const a = (k / agents) * Math.PI * 2;
      const at: Vec3 = [Math.cos(a) * ring, 0, Math.sin(a) * ring];
      dockParts.push({ geometry: new BoxGeometry(2.2, 1.6, 3), position: [at[0] * 1.13, 0, at[2] * 1.13], rotation: [0, Math.PI / 2 - a, 0] });
      sources.push([at[0] * 1.2, 0, at[2] * 1.2]);
    }
    return {
      hull: mergeParts(hullParts),
      docks: mergeParts(dockParts),
      dockPoints: sources,
      stream: generateStream(e.visual.seed, {
        count: 48 * agents,
        sources,
        sink: [0, 0, 0],
        spread: 0.8,
        bow: 0.25,
        period: [2.4, 4.2],
      }),
    };
  }, [e.visual.seed, agents]);

  const glows = useMemo(
    () => [
      { position: [0, 0, 0] as Vec3, color: stellar.B, size: 6, pulse: [0.2, 0] as const },
      ...dockPoints.map((p, i) => ({ position: p, color: colors.corona, size: 1.6, pulse: [0.3, i] as const })),
    ],
    [dockPoints],
  );

  return (
    <group>
      <group ref={spin} position={[position[0], position[1], position[2]]}>
        <Structure geometry={hull} position={[0, 0, 0]} color={HULL} lightDir={LIGHT} focusId={target.id} />
        <Structure geometry={docks} position={[0, 0, 0]} color={PANEL} emissive="#2b2117" lightDir={LIGHT} />
        <StreamPoints stream={stream} color={stellar.B} size={0.55} />
        <GlowPoints points={glows} />
      </group>
      <PickProxy target={target} radius={13} />
    </group>
  );
}

/** Qualcomm (upcoming): a slim mast with a slowly pulsing signal beacon, ahead on the route. */
function SignalBeacon({ e }: { e: Experience }) {
  const position = stationPosition(e.id);
  const target = targetOf(e.id);
  const mast = useMemo(
    () =>
      mergeParts([
        { geometry: new CylinderGeometry(0.22, 0.32, 16, 8), position: [0, 0, 0] },
        { geometry: new BoxGeometry(3, 0.6, 3), position: [0, -8, 0] },
        { geometry: new TorusGeometry(1.4, 0.12, 6, 32), position: [0, 6, 0], rotation: [Math.PI / 2, 0, 0] },
      ]),
    [],
  );
  const glow = useMemo(
    () => [
      { position: [0, 8.6, 0] as Vec3, color: colors.corona, size: 7, pulse: [0.45, 0] as const },
      { position: [0, 8.6, 0] as Vec3, color: stellar.K, size: 18, pulse: [0.45, 0.6] as const },
    ],
    [],
  );
  return (
    <group>
      <group position={[position[0], position[1], position[2]]}>
        <Structure geometry={mast} position={[0, 0, 0]} color={HULL} lightDir={LIGHT} focusId={target.id} />
        <GlowPoints points={glow} />
      </group>
      <PickProxy target={target} radius={10} />
    </group>
  );
}

const STATIONS: Record<string, (props: { e: Experience }) => React.JSX.Element> = {
  "observation-station": ObservationStation,
  "modular-lattice": ModularLattice,
  "agent-hub": AgentHub,
  beacon: SignalBeacon,
};

/** The route between stations in the order they happened; the leg to an upcoming one is dashed. */
function RouteLine() {
  const positions = useMemo(() => {
    const stations = stationRecords();
    const out: number[] = [];
    for (let i = 0; i < stations.length - 1; i++) {
      const a = stationPosition(stations[i]!.id);
      const b = stationPosition(stations[i + 1]!.id);
      const dashed = stations[i + 1]!.status === "upcoming";
      const steps = dashed ? 14 : 1;
      for (let k = 0; k < steps; k += dashed ? 2 : 1) {
        const t0 = k / steps;
        const t1 = (k + 1) / steps;
        out.push(
          a[0] + (b[0] - a[0]) * t0, a[1] + (b[1] - a[1]) * t0 - 9, a[2] + (b[2] - a[2]) * t0,
          a[0] + (b[0] - a[0]) * t1, a[1] + (b[1] - a[1]) * t1 - 9, a[2] + (b[2] - a[2]) * t1,
        );
      }
    }
    return new Float32Array(out);
  }, []);
  return <LineSet positions={positions} opacity={0.3} />;
}

export default function ExperienceRegion() {
  return (
    <Region id="experience">
      {stationRecords().map((e) => {
        const Station = STATIONS[e.visual.archetype];
        return Station ? <Station key={e.id} e={e} /> : null;
      })}
      <RouteLine />
    </Region>
  );
}
