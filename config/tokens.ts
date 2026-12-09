/**
 * Design tokens: the single source for DOM styling and shader uniforms (docs/BLUEPRINT.md §K).
 * `npm run tokens` writes styles/tokens.css from this file; a unit test fails if the two drift.
 * Keep this file free of imports so the generator script can load it directly with Node.
 */

export const colors = {
  /** The space field; plate scrims at 82 % opacity. */
  void: "#04060c",
  /** Primary text and the brightest stars. */
  starlight: "#eef1f8",
  /** Secondary text. */
  dust: "#9099ad",
  /** Primary accent (K-class star): interactive elements, focus, selection. */
  corona: "#ffd2a1",
  /** Secondary accent (B-class star): structure — orbits, leader lines, route map. */
  blueGiant: "#aabfff",
  /** Errors and warnings only. */
  flare: "#ff9a7a",
  /** Scene 8 (Beyond Technology) only. */
  rosin: "#e8b65c",
  pernambuco: "#8e3b2f",
  spruce: "#f3e2c2",
} as const;

/** Approximate blackbody colours by spectral class, for stars, planets and key lights. */
export const stellar = {
  O: "#9bb0ff",
  B: "#aabfff",
  A: "#cad7ff",
  F: "#f8f7ff",
  G: "#fff4ea",
  K: "#ffd2a1",
  M: "#ffcc6f",
} as const;

export const scrimOpacity = 0.82;

/** Major-third scale (1.25), in rem. Body is 17 px. */
export const typeScale = {
  sm: 0.8,
  base: 1.0625,
  lg: 1.25,
  xl: 1.563,
  "2xl": 1.953,
  "3xl": 2.441,
  "4xl": 3.052,
} as const;

/** Display size for the name: fluid between these rem values. */
export const displaySize = { minRem: 3.5, maxRem: 9, tracking: "0.08em" } as const;

/** 4 px spacing base (Tailwind's default `--spacing` unit). */
export const spacingUnitRem = 0.25;

/** Breakpoints in px, from 360 up. */
export const breakpoints = { sm: 360, md: 768, lg: 1024, xl: 1440 } as const;

/** Motion tokens. `ease` names are GSAP eases; `css` is the closest cubic-bezier for DOM transitions. */
export const motion = {
  micro: { ms: 150, ease: "power2.out", css: "cubic-bezier(0.25, 0.46, 0.45, 0.94)" },
  ui: { ms: 250, ease: "power2.out", css: "cubic-bezier(0.25, 0.46, 0.45, 0.94)" },
  focus: { ms: 1200, ease: "power3.inOut", css: "cubic-bezier(0.645, 0.045, 0.355, 1)" },
  release: { ms: 800, ease: "power3.inOut", css: "cubic-bezier(0.645, 0.045, 0.355, 1)" },
  intro: { ms: 6000, ease: "power2.inOut", css: "cubic-bezier(0.455, 0.03, 0.515, 0.955)" },
  regionFade: { ms: 600, ease: "power1.inOut", css: "cubic-bezier(0.445, 0.05, 0.55, 0.95)" },
} as const;

export const tokens = {
  colors,
  stellar,
  scrimOpacity,
  typeScale,
  displaySize,
  spacingUnitRem,
  breakpoints,
  motion,
} as const;

export type DesignTokens = typeof tokens;
