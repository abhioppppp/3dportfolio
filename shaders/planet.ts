import type { IUniform, Color, Vector3 } from "three";
import { simplexNoise } from "./noise";

/**
 * One planet shader for every world (docs/BLUEPRINT.md §F.2, §K.5): matte, low-saturation surfaces from a
 * three-colour palette, a hard terminator from the region's key light, colour carried mainly by the atmosphere rim,
 * and at most one signature emissive feature. Per-planet identity comes only from uniforms, so all planets share one
 * compiled program.
 */
export interface PlanetUniforms {
  [name: string]: IUniform;
  uTime: IUniform<number>;
  /** Region fade, 0 → 1 (shared object per region). */
  uFade: IUniform<number>;
  uColorA: IUniform<Color>;
  uColorB: IUniform<Color>;
  uColorC: IUniform<Color>;
  uAtmosphere: IUniform<Color>;
  /** World-space unit vector towards the key light. */
  uLightDir: IUniform<Vector3>;
  uNoiseScale: IUniform<number>;
  uOctaves: IUniform<number>;
  /** Offsets the noise field so planets with the same parameters still differ. */
  uSeed: IUniform<number>;
  /** Latitude band frequency (gas giants); 0 = no bands. */
  uBands: IUniform<number>;
  uBandWarp: IUniform<number>;
  /** Amplitude of the slow travelling wave through the bands (the seasonal ripple). */
  uBandWave: IUniform<number>;
  /** Terrain displacement in scene units; 0 = smooth sphere. */
  uDisplace: IUniform<number>;
  /** 1 = flat-shaded facets. */
  uFacets: IUniform<number>;
  /** 1 = Megabot's split: a quantised, crystalline half and a soft, clouded half. */
  uSplit: IUniform<number>;
  /** Strength of the emissive seam between the two halves (the routing core). */
  uGlow: IUniform<number>;
  /** 1 = a star: limb darkening, no night side. */
  uSelfLit: IUniform<number>;
  /** Hover and focus highlight, 0 → 1, brightens the rim. */
  uHighlight: IUniform<number>;
}

export const planetVertexShader = /* glsl */ `
  uniform float uDisplace;
  uniform float uNoiseScale;
  uniform float uSeed;
  uniform int uOctaves;

  varying vec3 vObj;
  varying vec3 vWorld;
  varying vec3 vNormalW;

  ${simplexNoise}

  void main() {
    vec3 dir = normalize(position);
    vec3 p = position;
    if (uDisplace > 0.0) {
      // Ridged mountains: only the positive part of the field lifts the surface.
      float h = fbm(dir * uNoiseScale + uSeed, uOctaves);
      p += normal * max(h, 0.0) * uDisplace * 2.0;
    }
    vObj = dir;
    vec4 world = modelMatrix * vec4(p, 1.0);
    vWorld = world.xyz;
    vNormalW = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

export const planetFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform float uFade;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform vec3 uColorC;
  uniform vec3 uAtmosphere;
  uniform vec3 uLightDir;
  uniform float uNoiseScale;
  uniform int uOctaves;
  uniform float uSeed;
  uniform float uBands;
  uniform float uBandWarp;
  uniform float uBandWave;
  uniform float uDisplace;
  uniform float uFacets;
  uniform float uSplit;
  uniform float uGlow;
  uniform float uSelfLit;
  uniform float uHighlight;

  varying vec3 vObj;
  varying vec3 vWorld;
  varying vec3 vNormalW;

  ${simplexNoise}

  vec3 palette(float t) {
    return t < 0.5 ? mix(uColorA, uColorB, t * 2.0) : mix(uColorB, uColorC, (t - 0.5) * 2.0);
  }

  void main() {
    vec3 n = normalize(vNormalW);
    if (uFacets > 0.5 || uDisplace > 0.0) {
      // Geometric normal from screen-space derivatives: crisp facets, or relief on displaced terrain.
      vec3 fn = normalize(cross(dFdx(vWorld), dFdy(vWorld)));
      if (dot(fn, n) < 0.0) fn = -fn;
      n = uFacets > 0.5 ? fn : normalize(mix(n, fn, 0.75));
    }

    float f = fbm(vObj * uNoiseScale + uSeed, uOctaves);
    float t;
    if (uBands > 0.0) {
      float wave = sin(uTime * 0.22 + vObj.x * 2.5 + vObj.z * 1.5) * uBandWave;
      t = 0.5 + 0.5 * sin(vObj.y * uBands + f * uBandWarp + wave);
      t = mix(t, f * 0.5 + 0.5, 0.3);
    } else {
      t = clamp(f * 0.8 + 0.5, 0.0, 1.0);
    }
    if (uSplit > 0.5) {
      float side = smoothstep(-0.1, 0.1, vObj.x);
      float cells = floor(t * 5.0 + 0.5) / 5.0;
      t = mix(t * 0.55 + 0.3, cells, side);
    }
    vec3 albedo = palette(t);

    vec3 V = normalize(cameraPosition - vWorld);
    float facing = max(dot(n, V), 0.0);
    float rim = pow(max(1.0 - facing, 0.0), 3.0);
    vec3 color;
    if (uSelfLit > 0.5) {
      color = albedo * (0.5 + 0.5 * facing) * 1.5 + uAtmosphere * rim * 0.6;
    } else {
      float ndl = dot(n, uLightDir);
      float day = smoothstep(-0.12, 0.35, ndl);
      color = albedo * (0.015 + max(ndl, 0.0) * 1.15) + uAtmosphere * rim * (0.1 + 0.9 * day) * 0.85;
    }
    if (uGlow > 0.0) {
      float seam = 1.0 - smoothstep(0.0, 0.07, abs(vObj.x));
      color += uAtmosphere * seam * uGlow * 1.4;
    }
    color += uAtmosphere * uHighlight * (0.25 * rim + 0.08);

    gl_FragColor = vec4(color * uFade, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

/** Additive glow shell drawn on the back faces of a slightly larger sphere. */
export interface AtmosphereUniforms {
  [name: string]: IUniform;
  uFade: IUniform<number>;
  uColor: IUniform<Color>;
  uLightDir: IUniform<Vector3>;
  /** −cos of the angle at which the planet's own edge is seen from the shell: √(1 − 1/scale²). */
  uEdge: IUniform<number>;
  uIntensity: IUniform<number>;
  /** 1 = lit all round (stars). */
  uSelfLit: IUniform<number>;
}

export const atmosphereVertexShader = /* glsl */ `
  varying vec3 vNormalW;
  varying vec3 vWorld;
  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    vWorld = world.xyz;
    vNormalW = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

export const atmosphereFragmentShader = /* glsl */ `
  uniform float uFade;
  uniform vec3 uColor;
  uniform vec3 uLightDir;
  uniform float uEdge;
  uniform float uIntensity;
  uniform float uSelfLit;
  varying vec3 vNormalW;
  varying vec3 vWorld;
  void main() {
    vec3 n = normalize(vNormalW);
    vec3 V = normalize(cameraPosition - vWorld);
    // Back faces: 0 at the shell's silhouette, 1 at the planet's edge.
    float k = clamp(-dot(n, V) / uEdge, 0.0, 1.0);
    float glow = k * k * k;
    float day = uSelfLit > 0.5 ? 1.0 : smoothstep(-0.35, 0.55, dot(n, uLightDir));
    gl_FragColor = vec4(uColor * glow * day * uIntensity * uFade, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

/** Planet ring: procedural radial bands, lit dimly from both sides. */
export interface PlanetRingUniforms {
  [name: string]: IUniform;
  uFade: IUniform<number>;
  uColor: IUniform<Color>;
  uLightDir: IUniform<Vector3>;
  uInner: IUniform<number>;
  uOuter: IUniform<number>;
  uSeed: IUniform<number>;
}

export const planetRingVertexShader = /* glsl */ `
  varying float vR;
  varying vec3 vNormalW;
  void main() {
    vR = length(position.xy);
    vNormalW = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const planetRingFragmentShader = /* glsl */ `
  uniform float uFade;
  uniform vec3 uColor;
  uniform vec3 uLightDir;
  uniform float uInner;
  uniform float uOuter;
  uniform float uSeed;
  varying float vR;
  varying vec3 vNormalW;

  float hash(float x) { return fract(sin(x * 127.1 + uSeed) * 43758.5453); }

  void main() {
    float t = (vR - uInner) / (uOuter - uInner);
    // Bands: a few broad lanes with fine ringlets, softened at both edges.
    float lane = floor(t * 18.0);
    float density = mix(0.25, 1.0, hash(lane)) * (0.6 + 0.4 * sin(t * 140.0 + uSeed));
    density *= smoothstep(0.0, 0.08, t) * smoothstep(1.0, 0.85, t);
    density *= 1.0 - 0.75 * smoothstep(0.55, 0.6, t) * smoothstep(0.66, 0.61, t); // a Cassini-like gap
    float light = 0.25 + 0.75 * abs(dot(normalize(vNormalW), uLightDir));
    gl_FragColor = vec4(uColor * light, density * 0.75 * uFade);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;
