import type { IUniform } from "three";

/**
 * Point shaders (docs/BLUEPRINT.md §F.2, §K.5): round, soft-edged, size-attenuated points. All use additive
 * blending without depth writes. `uScale` turns world-unit sizes into pixels (drawing-buffer height ÷ 2), as three's
 * PointsMaterial does; `uFade` is the region fade.
 */
export interface PointUniforms {
  [name: string]: IUniform;
  uTime: IUniform<number>;
  uFade: IUniform<number>;
  uScale: IUniform<number>;
  uMaxSize: IUniform<number>;
}

const softDisc = /* glsl */ `
  float softDisc(vec2 coord) {
    float d = length(coord - 0.5) * 2.0;
    if (d > 1.0) return -1.0;
    // Bright core with a gaussian halo: no hard edge.
    return exp(-d * d * 4.5) + 0.35 * exp(-d * d * 28.0);
  }
`;

const pointSize = /* glsl */ `
  float attenuatedSize(float size, vec4 mvPosition) {
    return size * uScale / max(-mvPosition.z, 0.001);
  }
`;

/** Glow sprites: ring crossings, beacons, cores, stars of the constellations. Optional slow pulse per point. */
export interface GlowUniforms extends PointUniforms {
  /** Multiplies every point's colour (hover highlight, pulse flashes). */
  uBoost: IUniform<number>;
}

export const glowVertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uScale;
  uniform float uMaxSize;
  attribute vec3 aColor;
  attribute float aSize;
  /** Pulse: x = rate (Hz, 0 = steady), y = phase. */
  attribute vec2 aPulse;
  varying vec3 vColor;
  varying float vAlpha;
  ${pointSize}
  void main() {
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    float pulse = aPulse.x > 0.0 ? 0.7 + 0.3 * sin(uTime * aPulse.x * 6.2831853 + aPulse.y) : 1.0;
    float size = attenuatedSize(aSize, mvPosition) * (0.85 + 0.15 * pulse);
    vAlpha = clamp(size / 2.0, 0.0, 1.0);
    gl_PointSize = clamp(size, 1.0, uMaxSize);
    vColor = aColor * pulse;
  }
`;

export const glowFragmentShader = /* glsl */ `
  uniform float uFade;
  uniform float uBoost;
  varying vec3 vColor;
  varying float vAlpha;
  ${softDisc}
  void main() {
    float a = softDisc(gl_PointCoord);
    if (a < 0.0) discard;
    gl_FragColor = vec4(vColor * uBoost * a * vAlpha * uFade, 1.0);
    #include <colorspace_fragment>
  }
`;

/** The project galaxy: per-point colour and size, a bounded differential swirl that never drifts off the arms. */
export interface GalaxyUniforms extends PointUniforms {
  uRadius: IUniform<number>;
  uSwirl: IUniform<number>;
}

export const galaxyVertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uScale;
  uniform float uMaxSize;
  uniform float uRadius;
  uniform float uSwirl;
  attribute vec3 aColor;
  attribute float aSize;
  varying vec3 vColor;
  varying float vAlpha;
  ${pointSize}
  void main() {
    vec3 p = position;
    float r = length(p.xz);
    // Inner parts turn ahead of outer ones, then ease back: motion without winding the arms up over time.
    float a = sin(uTime * 0.05 + r / uRadius * 3.0) * uSwirl * (1.0 - 0.6 * r / uRadius);
    float c = cos(a);
    float s = sin(a);
    p.xz = mat2(c, s, -s, c) * p.xz;
    vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    float size = attenuatedSize(aSize, mvPosition);
    vAlpha = clamp(size, 0.0, 1.0);
    gl_PointSize = clamp(size, 1.0, uMaxSize);
    vColor = aColor;
  }
`;

export const galaxyFragmentShader = /* glsl */ `
  uniform float uFade;
  varying vec3 vColor;
  varying float vAlpha;
  ${softDisc}
  void main() {
    float a = softDisc(gl_PointCoord);
    if (a < 0.0) discard;
    gl_FragColor = vec4(vColor * a * vAlpha * uFade, 1.0);
    #include <colorspace_fragment>
  }
`;

/** Particles flowing along quadratic Bézier paths (lib/procedural/structures.ts `generateStream`). */
export interface StreamUniforms extends PointUniforms {
  uSize: IUniform<number>;
}

export const streamVertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uScale;
  uniform float uMaxSize;
  uniform float uSize;
  attribute vec3 aControl;
  attribute vec3 aEnd;
  attribute vec2 aTiming;
  attribute vec3 aColor;
  varying vec3 vColor;
  varying float vAlpha;
  ${pointSize}
  void main() {
    float t = fract(aTiming.x + uTime * aTiming.y);
    float u = 1.0 - t;
    vec3 p = u * u * position + 2.0 * u * t * aControl + t * t * aEnd;
    vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    float size = attenuatedSize(uSize, mvPosition);
    // Fade in at the source and out just before the sink.
    vAlpha = clamp(size, 0.0, 1.0) * smoothstep(0.0, 0.15, t) * smoothstep(1.0, 0.85, t);
    gl_PointSize = clamp(size, 1.0, uMaxSize);
    vColor = aColor;
  }
`;

export const streamFragmentShader = glowFragmentShader.replace("uniform float uBoost;", "").replace("vColor * uBoost", "vColor");
