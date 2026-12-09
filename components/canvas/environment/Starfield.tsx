"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { AdditiveBlending, type Points, type ShaderMaterial } from "three";
import { stellar } from "@/config/tokens";
import { STARFIELD, type StarShell } from "@/config/world";
import { generateStarfield, type Starfield as StarfieldData } from "@/lib/procedural/starfield";
import { starFragmentShader, starVertexShader, type StarUniforms } from "@/shaders/stars";

interface StarShellPointsProps {
  field: StarfieldData;
  followCamera: boolean;
  twinkle: number;
}

/** One shell: one draw call. */
function StarShellPoints({ field, followCamera, twinkle }: StarShellPointsProps) {
  const points = useRef<Points>(null);
  const material = useRef<ShaderMaterial>(null);
  // Initial uniform values; later writes go through the material ref (refs are mutable, hook values are not).
  const uniforms = useMemo<StarUniforms>(
    () => ({
      uTime: { value: 0 },
      uScale: { value: 1 },
      uTwinkle: { value: 0 },
      uMaxSize: { value: STARFIELD.maxPointSizePx },
    }),
    [],
  );

  useEffect(() => {
    if (material.current) (material.current.uniforms as StarUniforms).uTwinkle.value = twinkle;
  }, [twinkle]);

  useFrame(({ clock, camera, size, viewport }) => {
    if (!material.current) return;
    const u = material.current.uniforms as StarUniforms;
    u.uTime.value = clock.elapsedTime;
    u.uScale.value = (size.height * viewport.dpr) / 2;
    u.uMaxSize.value = STARFIELD.maxPointSizePx * viewport.dpr;
    if (followCamera && points.current) points.current.position.copy(camera.position);
  });

  return (
    <points ref={points} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[field.positions, 3]} />
        <bufferAttribute attach="attributes-aColor" args={[field.colors, 3]} />
        <bufferAttribute attach="attributes-aSize" args={[field.sizes, 1]} />
        <bufferAttribute attach="attributes-aPhase" args={[field.phases, 1]} />
      </bufferGeometry>
      <shaderMaterial
        ref={material}
        vertexShader={starVertexShader}
        fragmentShader={starFragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={AdditiveBlending}
      />
    </points>
  );
}

function shellParams(shell: StarShell, count: number) {
  return {
    count: Math.round(count * shell.share),
    innerRadius: shell.innerRadius,
    outerRadius: shell.outerRadius,
    // Camera-following shells are generated around the origin and moved with the camera.
    center: shell.followCamera ? undefined : STARFIELD.center,
    size: shell.size,
    palette: stellar,
  };
}

/** Layered starfield (docs/BLUEPRINT.md §F.2): a fixed near shell for parallax and a camera-following far shell. */
export function Starfield({ count, twinkle }: { count: number; twinkle: number }) {
  const fields = useMemo(
    () => STARFIELD.shells.map((shell, i) => generateStarfield(STARFIELD.seed + i, shellParams(shell, count))),
    [count],
  );

  return (
    <>
      {fields.map((field, i) => (
        <StarShellPoints
          key={`${i}-${field.count}`}
          field={field}
          followCamera={STARFIELD.shells[i]!.followCamera}
          twinkle={twinkle}
        />
      ))}
    </>
  );
}
