import type { Color, IUniform, Vector3 } from "three";

/**
 * Shaders for small bodies, built structures, lines and the Core (docs/BLUEPRINT.md §F.2–F.3). Lighting is one key
 * light per region read from a uniform, plus a rim; there are no three.js lights and no shadow maps.
 */

/** Satellites, moons and pods: one instanced draw call per region; orbits computed on the GPU. */
export interface SatelliteUniforms {
  [name: string]: IUniform;
  uTime: IUniform<number>;
  uFade: IUniform<number>;
  uLightDir: IUniform<Vector3>;
  /** When 1, light comes from `uLightPos` (the galactic core) instead of `uLightDir`. */
  uPointLight: IUniform<number>;
  uLightPos: IUniform<Vector3>;
  uRim: IUniform<Color>;
}

/** Mirrors `orbitPointAt` in lib/procedural/orbits.ts; keep the two in step (a unit test checks the CPU side). */
export const satelliteVertexShader = /* glsl */ `
  uniform float uTime;
  attribute vec4 aOrbit;   // radius, speed, phase, size
  attribute vec4 aTilt;    // inclination, node, offset, emissive
  attribute vec3 aCenter;
  attribute vec3 aColor;
  varying vec3 vColor;
  varying vec3 vNormalW;
  varying vec3 vWorld;
  varying float vEmissive;

  void main() {
    float theta = aOrbit.z + aOrbit.y * uTime;
    vec3 o = vec3(cos(theta) * aOrbit.x + aTilt.z, 0.0, sin(theta) * aOrbit.x);
    float ci = cos(aTilt.x);
    float si = sin(aTilt.x);
    o = vec3(o.x, o.z * si, o.z * ci);
    float cn = cos(aTilt.y);
    float sn = sin(aTilt.y);
    o = vec3(o.x * cn + o.z * sn, o.y, -o.x * sn + o.z * cn);
    vec3 world = aCenter + o + position * aOrbit.w;
    vWorld = world;
    vNormalW = normal;
    vColor = aColor;
    vEmissive = aTilt.w;
    gl_Position = projectionMatrix * viewMatrix * vec4(world, 1.0);
  }
`;

export const satelliteFragmentShader = /* glsl */ `
  uniform float uFade;
  uniform vec3 uLightDir;
  uniform float uPointLight;
  uniform vec3 uLightPos;
  uniform vec3 uRim;
  varying vec3 vColor;
  varying vec3 vNormalW;
  varying vec3 vWorld;
  varying float vEmissive;
  void main() {
    vec3 n = normalize(vNormalW);
    vec3 L = uPointLight > 0.5 ? normalize(uLightPos - vWorld + vec3(0.0, 40.0, 0.0)) : uLightDir;
    vec3 V = normalize(cameraPosition - vWorld);
    float rim = pow(max(1.0 - max(dot(n, V), 0.0), 0.0), 2.5);
    vec3 lit = vColor * (0.04 + max(dot(n, L), 0.0)) + uRim * rim * 0.35;
    vec3 color = mix(lit, vColor * 1.6, vEmissive);
    gl_FragColor = vec4(color * uFade, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

/** Built structures (stations, the relay): flat-shaded, key-lit, optional per-instance colour and emission. */
export interface SolidUniforms {
  [name: string]: IUniform;
  uFade: IUniform<number>;
  uColor: IUniform<Color>;
  uEmissive: IUniform<Color>;
  uRim: IUniform<Color>;
  uLightDir: IUniform<Vector3>;
  /** Hover and focus highlight, 0 → 1, brightens the rim. */
  uHighlight: IUniform<number>;
}

export const solidVertexShader = /* glsl */ `
  varying vec3 vWorld;
  varying vec3 vTint;
  void main() {
    vec4 local = vec4(position, 1.0);
    #ifdef USE_INSTANCING
      local = instanceMatrix * local;
    #endif
    vTint = vec3(1.0);
    #ifdef USE_INSTANCING_COLOR
      vTint = instanceColor;
    #endif
    vec4 world = modelMatrix * local;
    vWorld = world.xyz;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

export const solidFragmentShader = /* glsl */ `
  uniform float uFade;
  uniform vec3 uColor;
  uniform vec3 uEmissive;
  uniform vec3 uRim;
  uniform vec3 uLightDir;
  uniform float uHighlight;
  varying vec3 vWorld;
  varying vec3 vTint;
  void main() {
    vec3 n = normalize(cross(dFdx(vWorld), dFdy(vWorld)));
    vec3 V = normalize(cameraPosition - vWorld);
    if (dot(n, V) < 0.0) n = -n;
    float ndl = max(dot(n, uLightDir), 0.0);
    float rim = pow(max(1.0 - max(dot(n, V), 0.0), 0.0), 3.0);
    vec3 base = uColor * vTint;
    vec3 color = base * (0.05 + ndl * 1.05) + uRim * rim * (0.3 + uHighlight) + uEmissive * vTint;
    color += uRim * uHighlight * 0.06;
    gl_FragColor = vec4(color * uFade, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

/** Lines: orbit paths, struts, constellation links, trails. Per-vertex alpha, additive. */
export interface LineUniforms {
  [name: string]: IUniform;
  uFade: IUniform<number>;
  uColor: IUniform<Color>;
  uOpacity: IUniform<number>;
}

export const lineVertexShader = /* glsl */ `
  attribute float aAlpha;
  varying float vAlpha;
  void main() {
    vAlpha = aAlpha;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const lineFragmentShader = /* glsl */ `
  uniform float uFade;
  uniform vec3 uColor;
  uniform float uOpacity;
  varying float vAlpha;
  void main() {
    gl_FragColor = vec4(uColor * uOpacity * vAlpha * uFade, 1.0);
    #include <colorspace_fragment>
  }
`;

/**
 * The Core's rings (§B Scene 1): thin, self-lit, brighter at the silhouette and where the two rings cross.
 * TorusGeometry's u runs around the main ring from +x, so the crossings on the shared x axis are at u = 0 and 0.5.
 */
export interface CoreRingUniforms {
  [name: string]: IUniform;
  uFade: IUniform<number>;
  uColor: IUniform<Color>;
  uCross: IUniform<Color>;
}

export const coreRingVertexShader = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormalW;
  varying vec3 vWorld;
  void main() {
    vUv = uv;
    vec4 world = modelMatrix * vec4(position, 1.0);
    vWorld = world.xyz;
    vNormalW = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

export const coreRingFragmentShader = /* glsl */ `
  uniform float uFade;
  uniform vec3 uColor;
  uniform vec3 uCross;
  varying vec2 vUv;
  varying vec3 vNormalW;
  varying vec3 vWorld;
  void main() {
    vec3 V = normalize(cameraPosition - vWorld);
    float rim = pow(max(1.0 - abs(dot(normalize(vNormalW), V)), 0.0), 1.5);
    float crossing = pow(abs(cos(vUv.x * 6.2831853)), 40.0);
    vec3 color = uColor * (0.45 + 0.75 * rim) + uCross * crossing * 2.2;
    gl_FragColor = vec4(color * uFade, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

/** A soft cone of light (the Cinema planet's projector beam): brightest at the apex, fading along its length. */
export interface BeamUniforms {
  [name: string]: IUniform;
  uFade: IUniform<number>;
  uColor: IUniform<Color>;
  uIntensity: IUniform<number>;
}

export const beamVertexShader = /* glsl */ `
  varying float vAlong;
  varying vec3 vNormalW;
  varying vec3 vWorld;
  void main() {
    // ConeGeometry's v runs 0 at the base to 1 at the apex.
    vAlong = uv.y;
    vec4 world = modelMatrix * vec4(position, 1.0);
    vWorld = world.xyz;
    vNormalW = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

export const beamFragmentShader = /* glsl */ `
  uniform float uFade;
  uniform vec3 uColor;
  uniform float uIntensity;
  varying float vAlong;
  varying vec3 vNormalW;
  varying vec3 vWorld;
  void main() {
    vec3 V = normalize(cameraPosition - vWorld);
    // Soft edges: faces seen edge-on fade out, so the cone reads as a volume of light, not a solid.
    float side = pow(abs(dot(normalize(vNormalW), V)), 1.5);
    float along = pow(max(vAlong, 0.0), 2.2);
    gl_FragColor = vec4(uColor * side * along * uIntensity * uFade, 1.0);
    #include <colorspace_fragment>
  }
`;
