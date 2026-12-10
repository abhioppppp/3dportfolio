"use client";

import { useEffect, useMemo, useRef } from "react";
import {
  AdditiveBlending,
  DoubleSide,
  BoxGeometry,
  BufferAttribute,
  CylinderGeometry,
  Matrix4,
  Quaternion,
  Vector3,
  Vector4,
  type BufferGeometry,
} from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { colors } from "@/config/tokens";
import { QUALITY_TIERS } from "@/config/quality";
import { REGION_ANCHORS } from "@/config/world";
import { gsap } from "@/lib/animation/gsap";
import { emitSound } from "@/lib/audio/events";
import { markerId } from "@/lib/content/ids";
import { keyArc, violinStrings, type StringId, type StringSpec } from "@/lib/procedural/instruments";
import {
  keyBarFragmentShader,
  keyBarVertexShader,
  stringFragmentShader,
  stringVertexShader,
  type KeyBarUniforms,
  type StringUniforms,
} from "@/shaders/instruments";
import { frameUniforms } from "@/shaders/shared";
import type { Vec3 } from "@/types/content";
import { useEnvStore } from "@/stores/env";
import { wakeEngine } from "../engine/TickerBridge";
import { GlowPoints, type GlowPoint } from "../objects/Bodies";
import { Nebula } from "../objects/Nebula";
import { MarkerProxy } from "../objects/PickProxy";
import { linearColor, tuple, useRenderTier } from "../objects/common";
import { useDomMarkers, useMarkerStore } from "../objects/markers";
import { Region, useRegion } from "./Region";

const ANCHOR = REGION_ANCHORS.beyond;
/** Turns the scene's local frame so the strings run along the flight path (local +x ≈ the way the camera travels). */
const YAW = 0.843;

const STRINGS = violinStrings({ length: 150, nutSpacing: 3.2, bridgeSpacing: 5.2, arch: 0.9, slowdown: 60 });
const CORE_RADIUS = 0.11;
const HALO_RADIUS = 1.7;
/** Segments along each string: enough for a smooth standing wave. */
const STRING_SEGMENTS = 96;
const PLUCK = { amplitude: 1.6, seconds: 2.4, flashSeconds: 1.2 };
const AMBIENT_AMPLITUDE = 0.35;

/** The 88 bars of light, on an arc behind the strings (seen from the camera's side), facing them. */
const KEYS = keyArc({ radius: 165, span: 1.9, whiteHeight: 36, blackHeight: 22, blackLift: 16 });
const KEYS_CENTER: Vec3 = [10, -34, 40];
const KEY_WIDTH = { white: 2.1, black: 1.3 };
const KEY_DEPTH = 0.5;

const toVec = (v: Vec3) => new Vector3(v[0], v[1], v[2]);
const Y = new Vector3(0, 1, 0);

/**
 * One open tube per string, merged into one geometry, tagged per vertex with the string's index (`aString`) and the
 * place along it (`aU`, 0 at the nut). The tubes are built along +y, which runs from the nut to the bridge once turned.
 */
function stringTubes(strings: readonly StringSpec[], radius: number): BufferGeometry {
  const parts = strings.map((s, i) => {
    const from = toVec(s.from);
    const to = toVec(s.to);
    const length = from.distanceTo(to);
    const g = new CylinderGeometry(radius, radius, length, 8, STRING_SEGMENTS, true);
    g.deleteAttribute("uv");
    const position = g.getAttribute("position");
    const u = new Float32Array(position.count);
    for (let k = 0; k < position.count; k++) u[k] = position.getY(k) / length + 0.5;
    g.setAttribute("aU", new BufferAttribute(u, 1));
    g.setAttribute("aString", new BufferAttribute(new Float32Array(position.count).fill(i), 1));
    const dir = to.clone().sub(from).normalize();
    const mid = from.clone().add(to).multiplyScalar(0.5);
    g.applyMatrix4(new Matrix4().compose(mid, new Quaternion().setFromUnitVectors(Y, dir), new Vector3(1, 1, 1)));
    return g;
  });
  const merged = mergeGeometries(parts, false);
  for (const g of parts) g.dispose();
  if (!merged) throw new Error("stringTubes: incompatible parts");
  merged.computeBoundingSphere();
  return merged;
}

/** Pick shape for a string: a unit box stretched along it. */
const PICK_BAR = new BoxGeometry(1, 1, 1);

/**
 * The four strings: a soft halo pass and a bright core pass, one draw call each, plus an invisible pick shape per
 * string. A pluck sets a string ringing and decays (§B Scene 8); under reduced motion it is a brief flash of light
 * instead. Hover and focus (its button in the panel, or the mouse over it) brighten a string, and the mouse arriving
 * over a string plucks it, like running a finger across them.
 */
function Strings() {
  const { fade } = useRegion();
  const core = useMemo(() => stringTubes(STRINGS, CORE_RADIUS), []);
  const halo = useMemo(() => stringTubes(STRINGS, HALO_RADIUS), []);
  useEffect(
    () => () => {
      core.dispose();
      halo.dispose();
    },
    [core, halo],
  );

  const shared = useMemo(
    () => ({
      uTime: frameUniforms.uTime,
      uFade: fade,
      uAmp: { value: new Vector4() },
      uHz: { value: new Vector4(...STRINGS.map((s) => s.visualHz)) },
      uGlow: { value: new Vector4() },
      uAmbient: { value: AMBIENT_AMPLITUDE },
    }),
    [fade],
  );
  const coreUniforms = useMemo<StringUniforms>(() => ({ ...shared, uColor: { value: linearColor(colors.spruce) } }), [shared]);
  const haloUniforms = useMemo<StringUniforms>(
    () => ({ ...shared, uColor: { value: linearColor(colors.rosin).multiplyScalar(0.3) } }),
    [shared],
  );

  /** Set once the listeners below are attached; the pick shapes call it. */
  const pluckRef = useRef<(id: StringId) => void>(() => undefined);

  useEffect(() => {
    const levels = STRINGS.map(() => ({ amp: 0, flash: 0, hover: 0 }));
    const write = (i: number) => {
      const l = levels[i]!;
      shared.uAmp.value.setComponent(i, l.amp);
      shared.uGlow.value.setComponent(i, Math.min(1.5, l.flash + l.hover * 0.6));
      wakeEngine();
    };
    const pluck = (id: StringId) => {
      const i = STRINGS.findIndex((s) => s.id === id);
      const l = levels[i];
      if (!l) return;
      emitSound({ type: "pluck", string: id });
      gsap.killTweensOf(l, "amp,flash");
      if (!useEnvStore.getState().reducedMotion) {
        l.amp = PLUCK.amplitude;
        gsap.to(l, { amp: 0, duration: PLUCK.seconds, ease: "power2.out", onUpdate: () => write(i) });
      }
      l.flash = 1;
      gsap.to(l, { flash: 0, duration: PLUCK.flashSeconds, ease: "power1.out", onUpdate: () => write(i) });
    };
    pluckRef.current = pluck;

    // Hover and focus highlight, from the marker store.
    let current: string | null | undefined;
    const highlight = ({ active }: { active: string | null }) => {
      if (active === current) return;
      current = active;
      STRINGS.forEach((s, i) => {
        const goal = active === markerId.string(s.id) ? 1 : 0;
        gsap.to(levels[i]!, { hover: goal, duration: 0.25, overwrite: "auto", onUpdate: () => write(i) });
      });
    };
    highlight(useMarkerStore.getState());
    const unsubscribe = useMarkerStore.subscribe(highlight);

    // The panel's buttons are plain server-rendered markup (`data-pluck`); this listener gives them their action.
    const onClick = (e: MouseEvent) => {
      const el = e.target instanceof Element ? e.target.closest<HTMLElement>("[data-pluck]") : null;
      const id = el?.dataset.pluck as StringId | undefined;
      if (id) pluck(id);
    };
    document.addEventListener("click", onClick);

    return () => {
      pluckRef.current = () => undefined;
      unsubscribe();
      document.removeEventListener("click", onClick);
      gsap.killTweensOf(levels);
    };
  }, [shared]);

  return (
    <>
      <mesh geometry={halo} frustumCulled={false}>
        <shaderMaterial
          vertexShader={stringVertexShader}
          fragmentShader={stringFragmentShader}
          defines={{ STRING_HALO: "" }}
          // Both walls of the tube, so the glow has no gaps where a string is seen down its length; half the colour above.
          side={DoubleSide}
          args={[{ uniforms: haloUniforms }]}
          transparent
          depthWrite={false}
          blending={AdditiveBlending}
        />
      </mesh>
      <mesh geometry={core} frustumCulled={false}>
        <shaderMaterial
          vertexShader={stringVertexShader}
          fragmentShader={stringFragmentShader}
          args={[{ uniforms: coreUniforms }]}
          transparent
          depthWrite={false}
          blending={AdditiveBlending}
        />
      </mesh>
      {STRINGS.map((s) => (
        <MarkerProxy
          key={s.id}
          id={markerId.string(s.id)}
          position={[(s.from[0] + s.to[0]) / 2, (s.from[1] + s.to[1]) / 2, (s.from[2] + s.to[2]) / 2]}
          scale={[s.to[0] - s.from[0], 2.4, 2.4]}
          geometry={PICK_BAR}
          onEnter={() => pluckRef.current(s.id)}
          onSelect={() => pluckRef.current(s.id)}
        />
      ))}
    </>
  );
}

const BAR = new BoxGeometry(1, 1, 1);

/** A piano keyboard abstracted to light: 88 bars on an arc, one instanced draw call. */
function KeyArc() {
  const { fade } = useRegion();
  const { matrices, key, black } = useMemo(() => {
    const m = new Matrix4();
    const q = new Quaternion();
    const s = new Vector3();
    const p = new Vector3();
    const out = new Float32Array(KEYS.count * 16);
    const keyAttr = new Float32Array(KEYS.count);
    const blackAttr = new Float32Array(KEYS.count);
    for (let k = 0; k < KEYS.count; k++) {
      const isBlack = KEYS.isBlack[k] === 1;
      const h = KEYS.heights[k]!;
      p.set(KEYS.positions[k * 3]!, KEYS.positions[k * 3 + 1]! + h / 2, KEYS.positions[k * 3 + 2]!);
      q.setFromAxisAngle(Y, KEYS.yaw[k]!);
      s.set(isBlack ? KEY_WIDTH.black : KEY_WIDTH.white, h, KEY_DEPTH);
      m.compose(p, q, s).toArray(out, k * 16);
      keyAttr[k] = k / KEYS.count;
      blackAttr[k] = isBlack ? 1 : 0;
    }
    return { matrices: out, key: keyAttr, black: blackAttr };
  }, []);
  const uniforms = useMemo<KeyBarUniforms>(
    () => ({
      uTime: frameUniforms.uTime,
      uFade: fade,
      uWhite: { value: linearColor(colors.spruce) },
      uBlack: { value: linearColor(colors.pernambuco) },
      uIntensity: { value: 0.55 },
    }),
    [fade],
  );
  return (
    <group position={tuple(KEYS_CENTER)} rotation={[0, Math.PI, 0]}>
      <instancedMesh args={[BAR, undefined, KEYS.count]} frustumCulled={false}>
        <instancedBufferAttribute attach="instanceMatrix" args={[matrices, 16]} />
        <instancedBufferAttribute attach="geometry-attributes-aKey" args={[key, 1]} />
        <instancedBufferAttribute attach="geometry-attributes-aBlack" args={[black, 1]} />
        <shaderMaterial
          vertexShader={keyBarVertexShader}
          fragmentShader={keyBarFragmentShader}
          args={[{ uniforms }]}
          transparent
          depthWrite={false}
          blending={AdditiveBlending}
        />
      </instancedMesh>
    </group>
  );
}

/** Small lights where the strings meet the nut and the bridge. */
const STRING_ENDS: GlowPoint[] = STRINGS.flatMap((s) => [
  { position: s.from, color: colors.rosin, size: 1.4 },
  { position: s.to, color: colors.spruce, size: 1.8 },
]);

/**
 * Beyond Technology (§B Scene 8): warm light. Four luminous strings tuned like a violin's (G, D, A, E) vibrate as
 * standing waves in front of a curved arc of 88 bars of light, with a warm nebula swelling slowly behind, like a bow.
 * Hovering a string with the mouse, tapping it, or pressing its button in the panel plucks it.
 */
export default function BeyondRegion() {
  useDomMarkers();
  const tier = useRenderTier();
  const nebula = QUALITY_TIERS[tier].nebula;

  return (
    <Region id="beyond">
      <group position={tuple(ANCHOR)} rotation={[0, YAW, 0]}>
        <Nebula
          position={[30, 40, 420]}
          rotation={[0, Math.PI, 0]}
          size={[1300, 900]}
          colorA={colors.pernambuco}
          colorB={colors.rosin}
          intensity={0.2}
          seed={8.3}
          pulse={[0.55, 0.22]}
          mode={nebula.mode === "live" ? nebula : { mode: "baked", size: nebula.size }}
        />
        <KeyArc />
        <Strings />
        <GlowPoints points={STRING_ENDS} />
      </group>
    </Region>
  );
}
