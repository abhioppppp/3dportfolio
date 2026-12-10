import type { Color, IUniform, Vector4 } from "three";

/**
 * Scene 8, Beyond Technology (docs/BLUEPRINT.md §B Scene 8, §K.2): luminous violin strings and an arc of 88 bars of
 * light, in the warm rosin, pernambuco and spruce tones that only this scene uses.
 */

/**
 * The four strings, merged into one tube geometry per pass (core and halo), each vertex tagged with its string
 * (`aString`, 0–3) and its place along it (`aU`, 0 at the nut, 1 at the bridge). Per-string values arrive as vec4s
 * picked with a one-hot mask, which works on every GLSL version.
 */
export interface StringUniforms {
  [name: string]: IUniform;
  uTime: IUniform<number>;
  uFade: IUniform<number>;
  /** Pluck amplitude per string, scene units; decays after a pluck. */
  uAmp: IUniform<Vector4>;
  /** Vibration rate per string as drawn, Hz (the tuning slowed down). */
  uHz: IUniform<Vector4>;
  /** Brightness boost per string: hover, focus and the flash of a pluck. */
  uGlow: IUniform<Vector4>;
  /** Resting shimmer amplitude (stops with time under reduced motion). */
  uAmbient: IUniform<number>;
  uColor: IUniform<Color>;
}

/** Mirrors `stringShape` in lib/procedural/instruments.ts. */
export const stringVertexShader = /* glsl */ `
  uniform float uTime;
  uniform vec4 uAmp;
  uniform vec4 uHz;
  uniform vec4 uGlow;
  uniform float uAmbient;
  attribute float aU;
  attribute float aString;
  varying vec3 vNormalW;
  varying vec3 vWorld;
  varying vec3 vAxis;
  varying float vGlow;

  const float PI = 3.14159265;

  void main() {
    vec4 pick = vec4(equal(vec4(floor(aString + 0.5)), vec4(0.0, 1.0, 2.0, 3.0)));
    float hz = dot(uHz, pick);
    float phase = 2.0 * PI * hz * uTime;
    float pluck = dot(uAmp, pick) * (sin(PI * aU) * cos(phase) + 0.3 * sin(2.0 * PI * aU) * cos(2.0 * phase));
    // At rest, each string sways in a slow standing wave of its own.
    float rest = uAmbient * sin(PI * aU) * sin(2.0 * PI * hz * 0.03 * uTime + aString * 1.7);
    vec3 p = position;
    p.y += pluck + rest;
    vec4 world = modelMatrix * vec4(p, 1.0);
    vWorld = world.xyz;
    vNormalW = normalize(mat3(modelMatrix) * normal);
    vAxis = normalize(mat3(modelMatrix) * vec3(1.0, 0.0, 0.0));
    vGlow = dot(uGlow, pick);
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

/** `STRING_HALO` draws the wide, soft glow around each string; without it, the bright thin core. */
export const stringFragmentShader = /* glsl */ `
  uniform float uFade;
  uniform vec3 uColor;
  varying vec3 vNormalW;
  varying vec3 vWorld;
  varying vec3 vAxis;
  varying float vGlow;

  void main() {
    #ifdef STRING_HALO
      // How squarely this point of the tube faces the eye across the string, ignoring the angle along it, so the
      // glow keeps its width when a string is seen end-on.
      vec3 V = normalize(cameraPosition - vWorld);
      vec3 across = V - vAxis * dot(V, vAxis);
      float facing = abs(dot(normalize(vNormalW), V)) / max(length(across), 1e-3);
      float glow = pow(clamp(facing, 0.0, 1.0), 6.0);
      vec3 color = uColor * glow * (0.28 + 0.9 * vGlow);
    #else
      vec3 color = uColor * (0.9 + 1.4 * vGlow);
    #endif
    gl_FragColor = vec4(color * uFade, 1.0);
    #include <colorspace_fragment>
  }
`;

/** The 88 bars: instanced, self-lit, brightest at the top, with a slow wave of light running across the keys. */
export interface KeyBarUniforms {
  [name: string]: IUniform;
  uTime: IUniform<number>;
  uFade: IUniform<number>;
  uWhite: IUniform<Color>;
  uBlack: IUniform<Color>;
  uIntensity: IUniform<number>;
}

export const keyBarVertexShader = /* glsl */ `
  attribute float aKey;
  attribute float aBlack;
  varying float vHeight;
  varying float vKey;
  varying float vBlack;
  void main() {
    // The unit box runs from −0.5 to 0.5; instances scale it to each bar's height.
    vHeight = position.y + 0.5;
    vKey = aKey;
    vBlack = aBlack;
    gl_Position = projectionMatrix * viewMatrix * modelMatrix * instanceMatrix * vec4(position, 1.0);
  }
`;

export const keyBarFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform float uFade;
  uniform vec3 uWhite;
  uniform vec3 uBlack;
  uniform float uIntensity;
  varying float vHeight;
  varying float vKey;
  varying float vBlack;
  void main() {
    float wave = 0.75 + 0.25 * sin(uTime * 0.5 - vKey * 14.0);
    float rise = pow(max(vHeight, 0.0), 1.6);
    vec3 base = mix(uWhite, uBlack, vBlack);
    gl_FragColor = vec4(base * rise * wave * uIntensity * uFade, 1.0);
    #include <colorspace_fragment>
  }
`;
