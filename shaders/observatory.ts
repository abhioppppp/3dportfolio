import type { Color, IUniform, Vector3 } from "three";

/**
 * Survey plates on the Achievements observatory ring (docs/BLUEPRINT.md §B Scene 7, §K.6): flat, dark, key-lit panels,
 * each with a glyph of light on its face and a thin inset frame, like an annotation plate. One instanced draw call.
 * The glyph says which group a plate belongs to; the words are in the DOM.
 */
export interface PlateUniforms {
  [name: string]: IUniform;
  uFade: IUniform<number>;
  uLightDir: IUniform<Vector3>;
  uBody: IUniform<Color>;
  uGlyph: IUniform<Color>;
  /** Glyph colour when the plate is highlighted. */
  uLit: IUniform<Color>;
}

export const plateVertexShader = /* glsl */ `
  attribute float aGlyph;
  attribute float aVariant;
  attribute float aLit;
  varying vec2 vUv;
  varying vec3 vNormalW;
  varying float vFront;
  varying float vGlyph;
  varying float vVariant;
  varying float vLit;
  void main() {
    vUv = uv;
    vFront = step(0.5, normal.z);
    vGlyph = aGlyph;
    vVariant = aVariant;
    vLit = aLit;
    mat4 model = modelMatrix * instanceMatrix;
    // Boxes scale along their own axes, so the face normals keep their direction.
    vNormalW = normalize(mat3(model) * normal);
    gl_Position = projectionMatrix * viewMatrix * model * vec4(position, 1.0);
  }
`;

export const plateFragmentShader = /* glsl */ `
  uniform float uFade;
  uniform vec3 uLightDir;
  uniform vec3 uBody;
  uniform vec3 uGlyph;
  uniform vec3 uLit;
  varying vec2 vUv;
  varying vec3 vNormalW;
  varying float vFront;
  varying float vGlyph;
  varying float vVariant;
  varying float vLit;

  // Anti-aliased line of half-width w along the zero set of a distance d.
  float line(float d, float w) {
    float aa = fwidth(d) * 1.2;
    return 1.0 - smoothstep(w - aa, w + aa, abs(d));
  }

  float segment(vec2 p, vec2 a, vec2 b) {
    vec2 pa = p - a;
    vec2 ba = b - a;
    return length(pa - ba * clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0));
  }

  // 0 academic: a seal of rings; 1 competitive: rising bars; 2 service: a cross in a circle; 3 leadership: chevrons.
  float glyph(vec2 q, float kind, float variant) {
    float w = 0.03;
    float g = 0.0;
    if (kind < 0.5) {
      g = max(line(length(q) - 0.42, w), line(length(q) - 0.06, 0.05));
      if (variant > 0.5) g = max(g, line(length(q) - 0.28, w));
      if (variant > 1.5) g = max(g, line(length(q) - 0.16, w));
    } else if (kind < 1.5) {
      for (int i = 0; i < 4; i++) {
        float x = -0.36 + float(i) * 0.24;
        float h = 0.25 + float(i) * 0.2;
        g = max(g, line(segment(q, vec2(x, -0.45), vec2(x, -0.45 + h)), 0.055));
      }
      g = max(g, line(segment(q, vec2(-0.5, -0.55), vec2(0.5, -0.55)), w));
    } else if (kind < 2.5) {
      g = max(line(length(q) - 0.42, w), line(segment(q, vec2(-0.24, 0.0), vec2(0.24, 0.0)), 0.05));
      g = max(g, line(segment(q, vec2(0.0, -0.24), vec2(0.0, 0.24)), 0.05));
    } else {
      for (int i = 0; i < 3; i++) {
        float y = -0.32 + float(i) * 0.28;
        g = max(g, line(segment(q, vec2(-0.34, y - 0.16), vec2(0.0, y)), w * 1.4));
        g = max(g, line(segment(q, vec2(0.34, y - 0.16), vec2(0.0, y)), w * 1.4));
      }
    }
    return g;
  }

  void main() {
    vec3 n = normalize(vNormalW);
    float ndl = max(dot(n, uLightDir), 0.0);
    vec3 color = uBody * (0.08 + ndl * 0.9);
    if (vFront > 0.5) {
      // Plates are taller than wide: keep the glyph round.
      vec2 q = (vUv - 0.5) * vec2(0.76, 1.0) * 2.0;
      float frame = line(max(abs(q.x) / 0.66, abs(q.y) / 0.9) - 1.0, 0.012);
      float caption = line(segment(q, vec2(-0.5, 0.74), vec2(-0.1, 0.74)), 0.02);
      float mark = glyph(q + vec2(0.0, 0.06), vGlyph, vVariant);
      vec3 ink = mix(uGlyph * 0.85, uLit * 1.8, vLit);
      color += ink * max(mark, 0.45 * max(frame, caption)) + uLit * vLit * 0.04;
    }
    gl_FragColor = vec4(color * uFade, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;
