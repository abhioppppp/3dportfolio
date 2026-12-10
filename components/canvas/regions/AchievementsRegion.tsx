"use client";

import { useEffect, useMemo, useRef, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import {
  BoxGeometry,
  CylinderGeometry,
  InstancedBufferAttribute,
  Matrix4,
  Quaternion,
  TorusGeometry,
  Vector3,
  type Group,
  type InstancedMesh,
  type Mesh,
} from "three";
import { colors, stellar } from "@/config/tokens";
import { REGION_ANCHORS } from "@/config/world";
import { gsap } from "@/lib/animation/gsap";
import { markerId, type PlateGroup } from "@/lib/content/ids";
import { arcSlots, ringPoint, type RingSlot } from "@/lib/procedural/observatory";
import { githubBeaconCount, keyLightDirection, surveyPlates, type SurveyPlate } from "@/lib/world/layout";
import { plateFragmentShader, plateVertexShader, type PlateUniforms } from "@/shaders/observatory";
import { scenes } from "@/data";
import type { Vec3 } from "@/types/content";
import { useEnvStore } from "@/stores/env";
import { wakeEngine } from "../engine/TickerBridge";
import { GlowPoints, type GlowPoint } from "../objects/Bodies";
import { MarkerProxy } from "../objects/PickProxy";
import { mergeParts, Structure, strutPart, type Part } from "../objects/Structure";
import { linearColor, tuple, vec3 } from "../objects/common";
import { useDomMarkers, useMarkerStore } from "../objects/markers";
import { Region, useRegion } from "./Region";

const ANCHOR = REGION_ANCHORS.achievements;
const LIGHT = keyLightDirection("achievements");

/** Main ring: academic, competitive and service plates facing out; a raised inner ring: leadership plates facing in. */
const RING = { radius: 34, tube: 0.38, span: 3.3 };
const INNER = { radius: 23, height: 11, span: 1.9 };
const PLATE_SIZE: Vec3 = [6.4, 8.4, 0.3];
/** Plates lean back a little so their faces catch the light from above. */
const PLATE_LEAN = -0.18;
/** The ring turns slowly back and forth (radians, radians per second), so the still composition always holds. */
const SWAY = { amplitude: 0.35, rate: 0.045 };
/** A highlighted plate turns this far towards the camera (1 = square on). */
const TURN = 0.85;

const GLYPH: Record<PlateGroup, number> = { academic: 0, competitive: 1, service: 2, leadership: 3 };

/** Turn the ring so its front (local +z) faces the camera's approach (the scene's keyframe position). */
const YAW = (() => {
  const cam = scenes.find((s) => s.id === "achievements")?.camera?.landscape.position ?? [ANCHOR[0], ANCHOR[1], ANCHOR[2] + 1];
  return Math.atan2(cam[0] - ANCHOR[0], cam[2] - ANCHOR[2]);
})();

interface PlacedPlate extends SurveyPlate {
  slot: RingSlot;
  /** Height above the ring plane. */
  y: number;
  radius: number;
  /** Leadership plates face in, across the ring, towards the viewer. */
  inward: boolean;
  variant: number;
}

function placePlates(): PlacedPlate[] {
  const plates = surveyPlates();
  const outer = plates.filter((p) => p.group !== "leadership");
  const inner = plates.filter((p) => p.group === "leadership");
  const outerSlots = arcSlots(outer.length, RING.radius, -RING.span / 2, RING.span / 2);
  const innerSlots = arcSlots(inner.length, INNER.radius, Math.PI - INNER.span / 2, Math.PI + INNER.span / 2);
  const variant = (list: SurveyPlate[], p: SurveyPlate) => list.filter((q) => q.group === p.group).indexOf(p) % 3;
  return [
    ...outer.map((p, i) => ({ ...p, slot: outerSlots[i]!, y: PLATE_SIZE[1] / 2 + 0.6, radius: RING.radius, inward: false, variant: variant(outer, p) })),
    ...inner.map((p, i) => ({ ...p, slot: innerSlots[i]!, y: INNER.height + PLATE_SIZE[1] / 2 + 0.4, radius: INNER.radius, inward: true, variant: variant(inner, p) })),
  ];
}

const PLATES = placePlates();
const PLATE_BOX = new BoxGeometry(1, 1, 1);
const PICK_BOX = new BoxGeometry(1, 1, 1);

/** The ring itself: main ring, a thin inner guide, a hub with spokes, and the raised leadership ring on its struts. */
function ringStructure() {
  const parts: Part[] = [
    { geometry: new TorusGeometry(RING.radius, RING.tube, 8, 160), rotation: [Math.PI / 2, 0, 0] },
    { geometry: new TorusGeometry(RING.radius - 3, 0.14, 6, 140), rotation: [Math.PI / 2, 0, 0] },
    { geometry: new TorusGeometry(INNER.radius, 0.26, 8, 120), position: [0, INNER.height, 0], rotation: [Math.PI / 2, 0, 0] },
    { geometry: new CylinderGeometry(3.2, 4, 3, 20), position: [0, 0, 0] },
    { geometry: new CylinderGeometry(0.5, 0.5, INNER.height + 6, 8), position: [0, (INNER.height + 6) / 2 - 1.5, 0] },
  ];
  const SPOKES = 8;
  for (let i = 0; i < SPOKES; i++) {
    const a = (i / SPOKES) * Math.PI * 2;
    parts.push(strutPart(ringPoint(3.6, a), ringPoint(RING.radius, a), 0.16, 5));
  }
  // Struts from the main ring's inner guide up to the raised ring.
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    parts.push(strutPart(ringPoint(RING.radius - 3, a), ringPoint(INNER.radius, a, INNER.height), 0.14, 5));
  }
  return mergeParts(parts);
}

/** Per-group highlight levels, tweened from the marker store (DOM block hovered or focused, or a plate picked). */
function useGroupLevels(): Record<PlateGroup, number> {
  const levels = useMemo<Record<PlateGroup, number>>(() => ({ academic: 0, competitive: 0, service: 0, leadership: 0 }), []);
  useEffect(() => {
    let current: string | null | undefined;
    const apply = ({ active }: { active: string | null }) => {
      if (active === current) return;
      current = active;
      const goals = Object.fromEntries(
        (Object.keys(levels) as PlateGroup[]).map((g) => [g, active === markerId.plates(g) ? 1 : 0]),
      );
      const reduce = useEnvStore.getState().reducedMotion;
      gsap.to(levels, { ...goals, duration: reduce ? 0.2 : 0.7, ease: "power2.inOut", overwrite: true, onUpdate: wakeEngine });
    };
    apply(useMarkerStore.getState());
    const unsubscribe = useMarkerStore.subscribe(apply);
    return () => {
      unsubscribe();
      gsap.killTweensOf(levels);
    };
  }, [levels]);
  return levels;
}

const m = new Matrix4();
const q = new Quaternion();
const facing = new Quaternion();
const scale = new Vector3(...PLATE_SIZE);
const pos = new Vector3();
const camLocal = new Vector3();
const inverse = new Matrix4();
const X = new Vector3(1, 0, 0);
const Y = new Vector3(0, 1, 0);
const lookM = new Matrix4();

/** The plates: placed on the turning rings every drawn frame; highlighted ones turn towards the camera (§B Scene 7). */
function Plates({ sway }: { sway: RefObject<number> }) {
  const { fade } = useRegion();
  const mesh = useRef<InstancedMesh>(null);
  const proxies = useRef<(Mesh | null)[]>([]);
  const group = useRef<Group>(null);
  const levels = useGroupLevels();

  const attributes = useMemo(
    () => ({
      glyph: new Float32Array(PLATES.map((p) => GLYPH[p.group])),
      variant: new Float32Array(PLATES.map((p) => p.variant)),
      lit: new Float32Array(PLATES.length),
    }),
    [],
  );
  const uniforms = useMemo<PlateUniforms>(
    () => ({
      uFade: fade,
      uLightDir: { value: vec3(LIGHT) },
      uBody: { value: linearColor("#262d3b") },
      uGlyph: { value: linearColor(colors.blueGiant) },
      uLit: { value: linearColor(colors.corona) },
    }),
    [fade],
  );

  useFrame(({ camera }) => {
    const g = group.current;
    const instances = mesh.current;
    if (!g || !instances) return;
    const litAttribute = instances.geometry.getAttribute("aLit") as InstancedBufferAttribute;
    g.updateWorldMatrix(true, false);
    camLocal.copy(camera.position).applyMatrix4(inverse.copy(g.matrixWorld).invert());
    PLATES.forEach((p, i) => {
      const angle = p.slot.angle + sway.current;
      const [x, , z] = ringPoint(p.radius, angle);
      pos.set(x, p.y, z);
      q.setFromAxisAngle(Y, p.inward ? angle + Math.PI : angle);
      facing.setFromAxisAngle(X, PLATE_LEAN);
      q.multiply(facing);
      const lit = levels[p.group];
      if (lit > 0) {
        // Face +z towards the camera: Matrix4.lookAt's z axis runs from the target (the plate) to the eye.
        lookM.lookAt(camLocal, pos, Y);
        facing.setFromRotationMatrix(lookM);
        q.slerp(facing, lit * TURN);
      }
      instances.setMatrixAt(i, m.compose(pos, q, scale));
      litAttribute.setX(i, lit);
      proxies.current[i]?.position.copy(pos);
    });
    instances.instanceMatrix.needsUpdate = true;
    litAttribute.needsUpdate = true;
  });

  return (
    <group ref={group}>
      <instancedMesh ref={mesh} args={[PLATE_BOX, undefined, PLATES.length]} frustumCulled={false}>
        <instancedBufferAttribute attach="geometry-attributes-aGlyph" args={[attributes.glyph, 1]} />
        <instancedBufferAttribute attach="geometry-attributes-aVariant" args={[attributes.variant, 1]} />
        <instancedBufferAttribute attach="geometry-attributes-aLit" args={[attributes.lit, 1]} />
        <shaderMaterial vertexShader={plateVertexShader} fragmentShader={plateFragmentShader} args={[{ uniforms }]} />
      </instancedMesh>
      {PLATES.map((p, i) => (
        <MarkerProxy
          key={p.id}
          id={markerId.plates(p.group)}
          scale={[PLATE_SIZE[0], PLATE_SIZE[1], 2]}
          geometry={PICK_BOX}
          ref={(el) => {
            proxies.current[i] = el;
          }}
        />
      ))}
    </group>
  );
}

/** Lights on the hub, and a beacon on the ring for each featured GitHub repository (none until chosen, §H.3). */
function ringLights(): GlowPoint[] {
  const beacons = githubBeaconCount();
  const slots = arcSlots(beacons, RING.radius, RING.span / 2 + 0.25, RING.span / 2 + 0.25 + beacons * 0.3);
  return [
    { position: [0, 2.2, 0], color: stellar.G, size: 4, pulse: [0.15, 0] },
    { position: [0, INNER.height + 4.8, 0], color: colors.corona, size: 2.4 },
    ...slots.map((s, i): GlowPoint => ({
      position: [s.position[0], 2.5, s.position[2]],
      color: colors.blueGiant,
      size: 2.2,
      pulse: [0.3, i],
    })),
  ];
}

/**
 * Achievements (§B Scene 7): an observatory ring that turns slowly back and forth. Survey plates line it, each with a
 * glyph of light: a seal for academic results, rising bars for LeetCode, a cross in a circle for service. A second,
 * raised arc holds the leadership roles (listed under Experience). Hovering or focusing a block in the panel, or a
 * plate, lights that group and turns its plates towards the camera.
 */
export default function AchievementsRegion() {
  useDomMarkers();
  const reducedMotion = useEnvStore((s) => s.reducedMotion);
  const structure = useMemo(() => ringStructure(), []);
  const lights = useMemo(() => ringLights(), []);
  const ring = useRef<Group>(null);
  /** The ring's current turn, radians: written first each frame, read by the plates. */
  const sway = useRef(0);

  useFrame(({ clock }) => {
    sway.current = reducedMotion ? 0 : SWAY.amplitude * Math.sin(clock.elapsedTime * SWAY.rate);
    if (ring.current) ring.current.rotation.y = sway.current;
  }, -1);

  return (
    <Region id="achievements">
      <group position={tuple(ANCHOR)} rotation={[0, YAW, 0]}>
        <group ref={ring}>
          <Structure geometry={structure} position={[0, 0, 0]} color="#7a8394" lightDir={LIGHT} />
          <GlowPoints points={lights} />
        </group>
        <Plates sway={sway} />
      </group>
    </Region>
  );
}
