import type { Color, IUniform, Texture, Vector2 } from "three";
import { simplexNoise } from "./noise";

/**
 * The Arrival's restrained nebula wash (docs/BLUEPRINT.md §B Scene 1, §F.2): domain-warped FBM on one large additive
 * quad. Three variants by define:
 * - default: live, drifting slowly (High tier, up to 4 octaves);
 * - `NEBULA_BAKE`: the same field rendered once into a render target (Medium 1024², Low 512²), linear colour;
 * - `NEBULA_BAKED`: draws that texture with a slow UV drift, so lower tiers pay one texture fetch per pixel.
 * Scene 8 reuses it in warm tones with a slow swell (`uPulse`, the bowing rhythm).
 */
export interface NebulaUniforms {
  [name: string]: IUniform;
  uTime: IUniform<number>;
  uFade: IUniform<number>;
  uOctaves: IUniform<number>;
  uColorA: IUniform<Color>;
  uColorB: IUniform<Color>;
  uIntensity: IUniform<number>;
  uSeed: IUniform<number>;
  uMap: IUniform<Texture | null>;
  /** Slow swell of the whole wash: x = rate (radians per second), y = depth (0 = steady). */
  uPulse: IUniform<Vector2>;
}

export const nebulaVertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    #ifdef NEBULA_BAKE
      gl_Position = vec4(uv * 2.0 - 1.0, 0.0, 1.0);
    #else
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    #endif
  }
`;

export const nebulaFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform float uFade;
  uniform int uOctaves;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform float uIntensity;
  uniform float uSeed;
  uniform sampler2D uMap;
  uniform vec2 uPulse;
  varying vec2 vUv;

  ${simplexNoise}

  vec3 nebula(vec2 uv, float t) {
    vec3 p = vec3(uv * 2.4, uSeed + t);
    vec3 q = vec3(fbm(p, uOctaves), fbm(p + vec3(5.2, 1.3, 2.8), uOctaves), 0.0);
    float n = fbm(p + 1.7 * q, uOctaves) * 0.5 + 0.5;
    // Soft-edged cloud, densest off-centre; filaments where the warped field peaks.
    float mask = smoothstep(0.72, 0.1, length((uv - vec2(0.55, 0.48)) * vec2(1.0, 1.35)));
    // Reaches zero before every edge of the quad, so no view ever shows its outline.
    vec2 edge = smoothstep(vec2(0.0), vec2(0.22), uv) * smoothstep(vec2(1.0), vec2(0.78), uv);
    mask *= edge.x * edge.y;
    float density = pow(clamp(n, 0.0, 1.0), 2.6) * mask;
    vec3 color = mix(uColorA, uColorB, smoothstep(0.4, 0.8, n + q.x * 0.25));
    return color * density;
  }

  void main() {
    float swell = 1.0 + uPulse.y * sin(uTime * uPulse.x);
    #if defined(NEBULA_BAKE)
      gl_FragColor = vec4(nebula(vUv, 0.0), 1.0);
    #elif defined(NEBULA_BAKED)
      vec2 drift = vec2(sin(uTime * 0.01), cos(uTime * 0.013)) * 0.004;
      vec3 c = texture2D(uMap, vUv + drift).rgb;
      gl_FragColor = vec4(c * uIntensity * swell * uFade, 1.0);
      #include <colorspace_fragment>
    #else
      gl_FragColor = vec4(nebula(vUv, uTime * 0.006) * uIntensity * swell * uFade, 1.0);
      #include <colorspace_fragment>
    #endif
  }
`;
