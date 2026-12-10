import type { IUniform } from "three";

/**
 * Uniform objects shared by every region material (docs/BLUEPRINT.md §F.1): written once per frame by
 * `FrameUniforms`, read by reference, so no material needs its own per-frame update.
 *
 * Pass uniforms to `<shaderMaterial>` as constructor args (`args={[{ uniforms }]}`), never as the `uniforms` prop:
 * R3F 9.8 copies each uniform given as a prop into a new object, which silently cuts these shared references.
 */
export const frameUniforms: {
  uTime: IUniform<number>;
  /** Drawing-buffer height ÷ 2: turns world-unit point sizes into pixels. */
  uScale: IUniform<number>;
  /** Largest point size in device pixels. */
  uMaxSize: IUniform<number>;
} = {
  uTime: { value: 0 },
  uScale: { value: 1 },
  uMaxSize: { value: 24 },
};
