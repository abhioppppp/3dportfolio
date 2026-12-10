"use client";

import { useEffect, useMemo } from "react";
import { BufferGeometry, Color, CylinderGeometry, Euler, Matrix4, Quaternion, Vector3 } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { colors } from "@/config/tokens";
import { solidFragmentShader, solidVertexShader, type SolidUniforms } from "@/shaders/bodies";
import type { Vec3 } from "@/types/content";
import { useRegion } from "../regions/Region";
import { linearColor, useHighlight, vec3 } from "./common";

/** One primitive placed in a structure's local frame. */
export interface Part {
  geometry: BufferGeometry;
  position?: Vec3;
  rotation?: readonly [number, number, number];
  scale?: Vec3;
}

const m = new Matrix4();
const q = new Quaternion();
const e = new Euler();
const p = new Vector3();
const s = new Vector3();
const Y_AXIS = new Vector3(0, 1, 0);

/** A round strut (a thin cylinder) from one point to another, as a part. */
export function strutPart(from: Vec3, to: Vec3, radius: number, sides = 6): Part {
  const a = new Vector3(...from);
  const b = new Vector3(...to);
  const dir = b.clone().sub(a);
  const length = dir.length();
  const turn = new Euler().setFromQuaternion(new Quaternion().setFromUnitVectors(Y_AXIS, dir.normalize()));
  const mid = a.add(b).multiplyScalar(0.5);
  return {
    geometry: new CylinderGeometry(radius, radius, length, sides),
    position: [mid.x, mid.y, mid.z],
    rotation: [turn.x, turn.y, turn.z],
  };
}

/**
 * Bakes primitives into one geometry (docs/BLUEPRINT.md §F.2: stations are composed from boxes, cylinders and tori,
 * merged so each material costs one draw call). Inputs are disposed. Only positions matter to the solid shader,
 * whose normals come from screen-space derivatives, so normals and UVs are dropped before merging.
 */
export function mergeParts(parts: readonly Part[]): BufferGeometry {
  const placed = parts.map((part) => {
    const g = part.geometry.index ? part.geometry.toNonIndexed() : part.geometry.clone();
    part.geometry.dispose();
    g.deleteAttribute("normal");
    g.deleteAttribute("uv");
    e.set(...(part.rotation ?? [0, 0, 0]));
    q.setFromEuler(e);
    p.set(...(part.position ?? [0, 0, 0]));
    s.set(...(part.scale ?? [1, 1, 1]));
    g.applyMatrix4(m.compose(p, q, s));
    return g;
  });
  const merged = mergeGeometries(placed, false);
  for (const g of placed) g.dispose();
  if (!merged) throw new Error("mergeParts: incompatible parts");
  merged.computeBoundingSphere();
  return merged;
}

export interface SolidOptions {
  color: string;
  emissive?: string;
  lightDir: Vec3;
  /** Selectable object id: drives the rim highlight. */
  focusId?: string;
}

/** Uniforms for the flat-shaded, key-lit solid material, with the region fade and an optional highlight. */
export function useSolidUniforms({ color, emissive, lightDir, focusId }: SolidOptions): SolidUniforms {
  const { fade } = useRegion();
  const uniforms = useMemo<SolidUniforms>(
    () => ({
      uFade: fade,
      uColor: { value: linearColor(color) },
      uEmissive: { value: emissive ? linearColor(emissive) : new Color(0, 0, 0) },
      uRim: { value: linearColor(colors.blueGiant) },
      uLightDir: { value: vec3(lightDir).normalize() },
      uHighlight: { value: 0 },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [fade, color, emissive],
  );
  useHighlight(focusId, uniforms.uHighlight);
  return uniforms;
}

/** A merged structure drawn with the solid material: one draw call. The geometry is disposed on unmount. */
export function Structure({ geometry, position, ...options }: SolidOptions & { geometry: BufferGeometry; position: Vec3 }) {
  const uniforms = useSolidUniforms(options);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return (
    <mesh geometry={geometry} position={[position[0], position[1], position[2]]}>
      <shaderMaterial vertexShader={solidVertexShader} fragmentShader={solidFragmentShader} args={[{ uniforms }]} />
    </mesh>
  );
}
