"use client";

import { useMemo } from "react";
import { AdditiveBlending, type IUniform } from "three";
import { colors } from "@/config/tokens";
import { packOrbits, type OrbitSpec } from "@/lib/procedural/orbits";
import type { Stream } from "@/lib/procedural/structures";
import type { Rgb } from "@/lib/utils/color";
import {
  lineFragmentShader,
  lineVertexShader,
  satelliteFragmentShader,
  satelliteVertexShader,
  type LineUniforms,
  type SatelliteUniforms,
} from "@/shaders/bodies";
import {
  glowFragmentShader,
  glowVertexShader,
  streamFragmentShader,
  streamVertexShader,
  type GlowUniforms,
  type StreamUniforms,
} from "@/shaders/points";
import { frameUniforms } from "@/shaders/shared";
import type { Vec3 } from "@/types/content";
import { useRegion } from "../regions/Region";
import { linearColor, toRgb, vec3 } from "./common";

/**
 * Small bodies and marks (docs/BLUEPRINT.md §F.2): each component is one draw call however many items it holds.
 */

export interface SatelliteSwarmProps {
  orbits: readonly OrbitSpec[];
  shape?: "sphere" | "box";
  /** Directional key light, or a point light position (the galactic core) when `lightPos` is set. */
  lightDir?: Vec3;
  lightPos?: Vec3;
}

/** Moons, satellites and pods on GPU orbits: one instanced mesh. */
export function SatelliteSwarm({ orbits, shape = "sphere", lightDir = [0, 1, 0], lightPos }: SatelliteSwarmProps) {
  const { fade } = useRegion();
  const packed = useMemo(() => packOrbits(orbits), [orbits]);
  const uniforms = useMemo<SatelliteUniforms>(
    () => ({
      uTime: frameUniforms.uTime,
      uFade: fade,
      uLightDir: { value: vec3(lightDir).normalize() },
      uPointLight: { value: lightPos ? 1 : 0 },
      uLightPos: { value: vec3(lightPos ?? [0, 0, 0]) },
      uRim: { value: linearColor(colors.blueGiant) },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [fade],
  );
  if (packed.count === 0) return null;
  return (
    // Positions come from the shader, so the mesh's own bounds mean nothing: never cull it.
    <instancedMesh args={[undefined, undefined, packed.count]} frustumCulled={false}>
      {shape === "box" ? <boxGeometry args={[1.6, 0.8, 0.8]} /> : <icosahedronGeometry args={[1, 1]} />}
      <instancedBufferAttribute attach="geometry-attributes-aOrbit" args={[packed.orbit, 4]} />
      <instancedBufferAttribute attach="geometry-attributes-aTilt" args={[packed.tilt, 4]} />
      <instancedBufferAttribute attach="geometry-attributes-aCenter" args={[packed.center, 3]} />
      <instancedBufferAttribute attach="geometry-attributes-aColor" args={[packed.color, 3]} />
      <shaderMaterial vertexShader={satelliteVertexShader} fragmentShader={satelliteFragmentShader} args={[{ uniforms }]} />
    </instancedMesh>
  );
}

export interface GlowPoint {
  position: Vec3;
  /** "#rrggbb" or linear RGB. */
  color: string | Rgb;
  /** Scene units (attenuated with distance). */
  size: number;
  /** Pulse rate in Hz (0 = steady) and phase. */
  pulse?: readonly [rate: number, phase: number];
}

/** Soft glow sprites: one points draw call. Pass `boost` to brighten them all from outside (pulses, highlights). */
export function GlowPoints({ points, boost }: { points: readonly GlowPoint[]; boost?: IUniform<number> }) {
  const { fade } = useRegion();
  const arrays = useMemo(() => {
    const position = new Float32Array(points.length * 3);
    const color = new Float32Array(points.length * 3);
    const size = new Float32Array(points.length);
    const pulse = new Float32Array(points.length * 2);
    points.forEach((p, i) => {
      position.set(p.position, i * 3);
      color.set(typeof p.color === "string" ? toRgb(linearColor(p.color)) : p.color, i * 3);
      size[i] = p.size;
      pulse.set(p.pulse ?? [0, 0], i * 2);
    });
    return { position, color, size, pulse };
  }, [points]);
  const uniforms = useMemo<GlowUniforms>(
    () => ({ ...frameUniforms, uFade: fade, uBoost: boost ?? { value: 1 } }),
    [fade, boost],
  );
  if (points.length === 0) return null;
  return (
    <points frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[arrays.position, 3]} />
        <bufferAttribute attach="attributes-aColor" args={[arrays.color, 3]} />
        <bufferAttribute attach="attributes-aSize" args={[arrays.size, 1]} />
        <bufferAttribute attach="attributes-aPulse" args={[arrays.pulse, 2]} />
      </bufferGeometry>
      <shaderMaterial
        vertexShader={glowVertexShader}
        fragmentShader={glowFragmentShader}
        args={[{ uniforms }]}
        transparent
        depthWrite={false}
        blending={AdditiveBlending}
      />
    </points>
  );
}

export interface LineSetProps {
  /** Line-segment pairs. */
  positions: Float32Array;
  /** Per-vertex alpha (default 1). */
  alpha?: Float32Array;
  color?: string;
  opacity?: number;
}

/** Orbit paths, struts, links, trails: one additive `LineSegments` draw call (1 px lines, §F.2). */
export function LineSet({ positions, alpha, color = colors.blueGiant, opacity = 0.35 }: LineSetProps) {
  const { fade } = useRegion();
  const alphas = useMemo(() => alpha ?? new Float32Array(positions.length / 3).fill(1), [alpha, positions]);
  const uniforms = useMemo<LineUniforms>(
    () => ({ uFade: fade, uColor: { value: linearColor(color) }, uOpacity: { value: opacity } }),
    [fade, color, opacity],
  );
  if (positions.length === 0) return null;
  return (
    <lineSegments>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-aAlpha" args={[alphas, 1]} />
      </bufferGeometry>
      <shaderMaterial
        vertexShader={lineVertexShader}
        fragmentShader={lineFragmentShader}
        args={[{ uniforms }]}
        transparent
        depthWrite={false}
        blending={AdditiveBlending}
      />
    </lineSegments>
  );
}

/** Particles flowing from sources to a sink (Megabot's inbound documents, Genworx's data streams). */
export function StreamPoints({ stream, color, size }: { stream: Stream; color: string; size: number }) {
  const { fade } = useRegion();
  const colorArray = useMemo(() => {
    const rgb = toRgb(linearColor(color));
    const out = new Float32Array(stream.count * 3);
    for (let i = 0; i < stream.count; i++) out.set(rgb, i * 3);
    return out;
  }, [stream, color]);
  const uniforms = useMemo<StreamUniforms>(
    () => ({ ...frameUniforms, uFade: fade, uSize: { value: size } }),
    [fade, size],
  );
  return (
    <points frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[stream.start, 3]} />
        <bufferAttribute attach="attributes-aControl" args={[stream.control, 3]} />
        <bufferAttribute attach="attributes-aEnd" args={[stream.end, 3]} />
        <bufferAttribute attach="attributes-aTiming" args={[stream.timing, 2]} />
        <bufferAttribute attach="attributes-aColor" args={[colorArray, 3]} />
      </bufferGeometry>
      <shaderMaterial
        vertexShader={streamVertexShader}
        fragmentShader={streamFragmentShader}
        args={[{ uniforms }]}
        transparent
        depthWrite={false}
        blending={AdditiveBlending}
      />
    </points>
  );
}
