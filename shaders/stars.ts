import type { IUniform } from "three";

/** Star points (docs/BLUEPRINT.md §F.2, §K.5): size-attenuated, spectral colour per star, gentle twinkle on the GPU. */
export interface StarUniforms {
  [name: string]: IUniform;
  uTime: IUniform<number>;
  /** Drawing-buffer height ÷ 2: turns world-unit sizes into pixels, as three's PointsMaterial does. */
  uScale: IUniform<number>;
  /** Twinkle amplitude, 0 to 0.15; 0 under reduced motion. */
  uTwinkle: IUniform<number>;
  /** Largest point size in device pixels. */
  uMaxSize: IUniform<number>;
}

export const starVertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uScale;
  uniform float uTwinkle;
  uniform float uMaxSize;

  attribute vec3 aColor;
  attribute float aSize;
  attribute float aPhase;

  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float size = aSize * uScale / max(-mvPosition.z, 0.001);
    // Sub-pixel stars stay 1 px wide and fade instead, so they do not shimmer.
    vAlpha = clamp(size, 0.0, 1.0);
    gl_PointSize = clamp(size, 1.0, uMaxSize);

    float speed = 0.6 + fract(aPhase * 7.13) * 1.4;
    float twinkle = 1.0 - uTwinkle * (0.5 + 0.5 * sin(uTime * speed + aPhase));
    vColor = aColor * twinkle;
  }
`;

export const starFragmentShader = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    // Bright core with a soft falloff: round, soft-edged, no hard disc.
    float core = smoothstep(0.5, 0.0, d);
    float alpha = core * core * vAlpha;
    gl_FragColor = vec4(vColor, alpha);
    #include <colorspace_fragment>
  }
`;
