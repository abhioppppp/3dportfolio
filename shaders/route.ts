import type { Color, IUniform } from "three";

/**
 * The route-reveal ending (Phase 9): a line through every scene that lights from the first scene to the last as
 * `uReveal` goes 0 → 1, brightest at its moving head, and a node at each scene that lights as the line reaches it.
 * Constant pixel width and size: the overview is seen from thousands of units away.
 */
export interface RouteUniforms {
  [name: string]: IUniform;
  uReveal: IUniform<number>;
  uOpacity: IUniform<number>;
  uColor: IUniform<Color>;
  uHead: IUniform<Color>;
  uSize: IUniform<number>;
}

const head = /* glsl */ `
  // Within this share of the route behind the head, the colour warms to the head colour.
  const float HEAD = 0.06;
  float headWeight(float along, float reveal) {
    return clamp(1.0 - (reveal - along) / HEAD, 0.0, 1.0);
  }
`;

export const routeLineVertexShader = /* glsl */ `
  attribute float aAlong;
  varying float vAlong;
  void main() {
    vAlong = aAlong;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const routeLineFragmentShader = /* glsl */ `
  uniform float uReveal;
  uniform float uOpacity;
  uniform vec3 uColor;
  uniform vec3 uHead;
  varying float vAlong;
  ${head}
  void main() {
    if (vAlong > uReveal) discard;
    float h = headWeight(vAlong, uReveal);
    vec3 color = mix(uColor, uHead, h) * uOpacity * (1.0 + 1.5 * h);
    gl_FragColor = vec4(color, 1.0);
    #include <colorspace_fragment>
  }
`;

export const routeNodeVertexShader = /* glsl */ `
  uniform float uReveal;
  uniform float uSize;
  attribute float aAlong;
  varying float vLit;
  varying float vHead;
  ${head}
  void main() {
    // A node lights as the line reaches it; a tiny lead keeps the last node lit at reveal = 1 despite rounding.
    vLit = step(aAlong, uReveal + 1e-4);
    vHead = headWeight(aAlong, uReveal) * vLit;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = uSize * (1.0 + vHead);
  }
`;

export const routeNodeFragmentShader = /* glsl */ `
  uniform float uOpacity;
  uniform vec3 uColor;
  uniform vec3 uHead;
  varying float vLit;
  varying float vHead;
  void main() {
    if (vLit < 0.5) discard;
    float d = length(gl_PointCoord - 0.5) * 2.0;
    if (d > 1.0) discard;
    // A ring with a soft core, like the route map's scene nodes.
    float ring = smoothstep(0.62, 0.78, d) * (1.0 - smoothstep(0.86, 1.0, d));
    float core = exp(-d * d * 10.0) * 0.8;
    vec3 color = mix(uColor, uHead, vHead) * (ring + core) * (0.6 + uOpacity);
    gl_FragColor = vec4(color, 1.0);
    #include <colorspace_fragment>
  }
`;
