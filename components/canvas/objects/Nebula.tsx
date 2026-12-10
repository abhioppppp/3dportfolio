"use client";

import { useLayoutEffect, useMemo } from "react";
import { useThree } from "@react-three/fiber";
import {
  AdditiveBlending,
  HalfFloatType,
  LinearFilter,
  Mesh,
  OrthographicCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  Vector2,
  WebGLRenderTarget,
  type Texture,
} from "three";
import { nebulaFragmentShader, nebulaVertexShader, type NebulaUniforms } from "@/shaders/nebula";
import { frameUniforms } from "@/shaders/shared";
import type { Vec3 } from "@/types/content";
import { useRegion } from "../regions/Region";
import { linearColor, tuple } from "./common";

/** Octaves used when baking: the bake runs once, so it can afford the High tier's detail. */
const BAKE_OCTAVES = 4;

export interface NebulaProps {
  position: Vec3;
  rotation: readonly [number, number, number];
  size: readonly [width: number, height: number];
  colorA: string;
  colorB: string;
  intensity: number;
  seed: number;
  /** "live" FBM with this many octaves, or baked once into a square texture of this size (§L.2). */
  mode: { mode: "live"; octaves: number } | { mode: "baked"; size: number };
  /** Slow swell: rate in radians per second and depth (default: steady). Stops with time under reduced motion. */
  pulse?: readonly [rate: number, depth: number];
}

/**
 * Renders the nebula field once into a half-float render target (linear colour, so dark gradients do not band). The
 * target is allocated with the component and filled in a layout effect, before the next frame draws; never during
 * render or inside the frame loop. It is disposed with the component.
 */
function useBakedNebula(size: number | null, colorA: string, colorB: string, seed: number): Texture | null {
  const gl = useThree((s) => s.gl);
  const target = useMemo(
    () =>
      size
        ? new WebGLRenderTarget(size, size, {
            type: HalfFloatType,
            minFilter: LinearFilter,
            magFilter: LinearFilter,
            depthBuffer: false,
          })
        : null,
    [size],
  );

  useLayoutEffect(() => {
    if (!target) return;
    const material = new ShaderMaterial({
      vertexShader: nebulaVertexShader,
      fragmentShader: nebulaFragmentShader,
      defines: { NEBULA_BAKE: "" },
      uniforms: {
        uTime: { value: 0 },
        uFade: { value: 1 },
        uOctaves: { value: BAKE_OCTAVES },
        uColorA: { value: linearColor(colorA) },
        uColorB: { value: linearColor(colorB) },
        uIntensity: { value: 1 },
        uSeed: { value: seed },
        uMap: { value: null },
        uPulse: { value: new Vector2(0, 0) },
      },
    });
    const quad = new Mesh(new PlaneGeometry(2, 2), material);
    quad.frustumCulled = false;
    const previous = gl.getRenderTarget();
    gl.setRenderTarget(target);
    gl.render(new Scene().add(quad), new OrthographicCamera(-1, 1, 1, -1, 0, 1));
    gl.setRenderTarget(previous);
    material.dispose();
    quad.geometry.dispose();
    return () => target.dispose();
  }, [gl, target, colorA, colorB, seed]);

  return target?.texture ?? null;
}

/** A restrained nebula wash on one large additive quad (docs/BLUEPRINT.md §F.2). */
export function Nebula({ position, rotation, size, colorA, colorB, intensity, seed, mode, pulse = [0, 0] }: NebulaProps) {
  const { fade } = useRegion();
  const baked = useBakedNebula(mode.mode === "baked" ? mode.size : null, colorA, colorB, seed);

  const uniforms = useMemo<NebulaUniforms>(
    () => ({
      uTime: frameUniforms.uTime,
      uFade: fade,
      uOctaves: { value: mode.mode === "live" ? mode.octaves : BAKE_OCTAVES },
      uColorA: { value: linearColor(colorA) },
      uColorB: { value: linearColor(colorB) },
      uIntensity: { value: intensity },
      uSeed: { value: seed },
      uMap: { value: baked },
      uPulse: { value: new Vector2(pulse[0], pulse[1]) },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [fade, mode, colorA, colorB, intensity, seed, baked, pulse[0], pulse[1]],
  );

  return (
    <mesh position={tuple(position)} rotation={[rotation[0], rotation[1], rotation[2]]} renderOrder={-1}>
      <planeGeometry args={[size[0], size[1]]} />
      <shaderMaterial
        key={mode.mode}
        vertexShader={nebulaVertexShader}
        fragmentShader={nebulaFragmentShader}
        defines={mode.mode === "baked" ? { NEBULA_BAKED: "" } : {}}
        args={[{ uniforms }]}
        transparent
        depthWrite={false}
        blending={AdditiveBlending}
      />
    </mesh>
  );
}
