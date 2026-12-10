/**
 * World, camera and engine constants (docs/BLUEPRINT.md §D.2, §G, §L). Scene units are arbitrary;
 * neighbouring scene regions sit roughly 500 units apart.
 */

export const CAMERA = {
  near: 0.5,
  /** Covers the whole route from the ending's overview (Contact `outro`); every scene pose sees far less. */
  far: 7000,
  /** Vertical FOV clamp in degrees (§L.4). */
  minVFov: 35,
  maxVFov: 75,
  /** Aspect (width ÷ height) at or below which the portrait keyframe applies fully. */
  portraitAspect: 0.6,
  /** Aspect at or above which the landscape keyframe applies fully. */
  landscapeAspect: 1,
  /** Exponential damping rates (1/s) for `THREE.MathUtils.damp`: higher follows faster. */
  damping: { position: 2.6, target: 3.2, fov: 3 },
  /** The rig counts as settled when position and target are both closer than this to their goals. */
  settleDistance: 0.02,
  /** Pointer parallax: maximum yaw and pitch in degrees (§G.2) and its damping rate. */
  parallaxMaxDeg: 3,
  parallaxDamping: 2,
} as const;

/**
 * The route-reveal ending (Phase 9): over the journey's last stretch of scroll, from this far (in viewport heights)
 * past the top of the last section to the end, the camera pulls back to the last scene's `outro` pose and the route
 * through every scene lights up from the first scene to the last.
 */
export const ENDING = {
  startAfterViewports: 0.35,
  /** Route line and scene nodes (§K.2: `blue-giant` is information structure, `corona` the travelled head). */
  route: { samplesPerSegment: 48, opacity: 0.55, nodeSize: 9, headSize: 18 },
} as const;

/** Share of each scene's scroll segment spent dwelling at its keyframe before the flight to the next (§D.4). */
export const DWELL_FRACTION = 0.45;
/** GSAP ease for each flight between keyframes; damping in CameraRig smooths it further. */
export const FLIGHT_EASE = "power2.inOut";

export const ENGINE = {
  /** Largest frame delta passed to R3F, in seconds; longer gaps (sleep, tab switch) are clamped. */
  maxDeltaSeconds: 1 / 15,
  /** Give up on the 3D engine if it has not drawn a frame by then (§J.5). */
  readyTimeoutMs: 12_000,
  /** Wait this long after the first frame before measuring frame rate (shader compile, warm-up). */
  monitorWarmupMs: 1500,
  /** Two context losses in one session keep the page static (§F.5). */
  maxContextLosses: 2,
  /** Development stats logging interval. */
  statsIntervalMs: 5000,
  /** Canvas crossfade over the poster (§J.2). */
  revealMs: 600,
} as const;

/**
 * High-tier post-processing (§F.6, T-09): Bloom + Vignette + the tone mapping the renderer would otherwise apply, merged
 * into one effect pass. The threshold is high, so only emissive cores and dense star light bloom; plates and text are
 * DOM and never pass through it.
 */
export const POST_EFFECTS = {
  /** MSAA samples in the composer's buffers; the canvas itself then needs no antialiasing. */
  multisampling: 4,
  bloom: { intensity: 0.7, luminanceThreshold: 0.72, luminanceSmoothing: 0.22, radius: 0.62 },
  /** Darkens only the outer corners: text plates sit nearer the middle and only gain contrast. */
  vignette: { offset: 0.32, darkness: 0.55 },
} as const;

export interface StarShell {
  /** Share of the tier's star count. Shares sum to 1. */
  share: number;
  innerRadius: number;
  outerRadius: number;
  /** Point size range in scene units (attenuated by distance) before the brightness power law. */
  size: [min: number, max: number];
  /** Far shells move with the camera so the sky never runs out; near shells stay put and give parallax. */
  followCamera: boolean;
  /** Fixed shells only: world-space centre. */
  center?: readonly [number, number, number];
}

/**
 * Starfield shells (§F.2). Three fixed near shells give parallax along the route, one per third of it (Arrival to
 * Education, Experience to Skills, Achievements to Contact); the far shell follows the camera so the sky never runs
 * out. Each shell is one draw call.
 */
export const STARFIELD = {
  seed: 20261209,
  shells: [
    { share: 0.16, innerRadius: 140, outerRadius: 900, size: [1.4, 5], followCamera: false, center: [160, -10, -240] },
    { share: 0.16, innerRadius: 200, outerRadius: 1000, size: [1.4, 5], followCamera: false, center: [1400, -40, -1700] },
    { share: 0.16, innerRadius: 200, outerRadius: 1000, size: [1.4, 5], followCamera: false, center: [2560, 10, -3000] },
    { share: 0.52, innerRadius: 1100, outerRadius: 1700, size: [3, 11], followCamera: true },
  ] satisfies StarShell[],
  /** Twinkle amplitude, ≤ 15 % (§K.5). */
  twinkle: 0.15,
  /** Cap on point size in device pixels. */
  maxPointSizePx: 24,
} as const;

/** Scene regions in 3D: all nine scenes (§B.10; the stretch regions joined in Phase 7). */
export type RegionId =
  | "arrival"
  | "origin"
  | "education"
  | "experience"
  | "projects"
  | "skills"
  | "achievements"
  | "beyond"
  | "contact";

/**
 * Region anchors in world space: the centre of each region's composition along one gently curving route (§B.0).
 * Neighbours sit 280 to 750 units apart. Origin sits off the Arrival's line of sight, between it and Education.
 * Contact moved out by (810, 0, −880) in Phase 7 to make room for Achievements and Beyond; its keyframes moved with it,
 * so its framing is unchanged.
 */
export const REGION_ANCHORS = {
  arrival: [0, 0, 0],
  origin: [200, 40, -190],
  education: [320, -20, -480],
  experience: [780, -50, -1000],
  projects: [1300, -110, -1600],
  skills: [1760, 30, -2120],
  achievements: [2150, 40, -2560],
  beyond: [2560, 20, -3020],
  contact: [2930, 10, -3440],
} as const satisfies Record<RegionId, readonly [number, number, number]>;

/**
 * Each region's key light (§F.3, §K.2): the direction towards its star (world space, normalised where used) and its
 * stellar class. Custom shaders read these as uniforms; there are no three.js lights and no shadow maps (§F.1).
 * The Project Galaxy lights each planet from the galactic core instead.
 */
export const KEY_LIGHTS = {
  arrival: { direction: [0.45, 0.55, 0.7], class: "F" },
  education: { direction: [-0.55, 0.4, 0.75], class: "A" },
  experience: { direction: [-0.45, 0.5, 0.75], class: "B" },
  projects: { direction: [0, 1, 0], class: "G" },
  skills: { direction: [0, 0, 1], class: "A" },
  origin: { direction: [0.55, 0.45, 0.7], class: "G" },
  achievements: { direction: [-0.4, 0.65, 0.65], class: "G" },
  beyond: { direction: [0.35, 0.55, 0.75], class: "K" },
  contact: { direction: [0.5, 0.45, 0.75], class: "F" },
} as const satisfies Record<RegionId, { direction: readonly [number, number, number]; class: string }>;

/** Project Galaxy shape (§B Scene 5, §F.2). Radii in scene units; `spin` in radians per unit of radius. */
export const GALAXY = {
  seed: 2612,
  radius: 260,
  arms: 3,
  spin: 0.011,
  randomness: 0.3,
  randomnessPower: 2.4,
  /** Vertical spread as a share of the radius. */
  thickness: 0.05,
  /** Share of points in the central bulge. */
  coreFraction: 0.14,
  size: [0.45, 2] as [number, number],
  /** Galaxy plane tilt (Euler XYZ, radians), so the disc reads in three-quarter view. */
  tilt: [0.16, 0.5, -0.06] as [number, number, number],
  /** Planet distance from the core by placement order (1 = nearest, most recent). */
  planetRadii: [62, 92, 122, 152, 186, 220],
  /** Bounded swirl of the disc in the vertex shader (radians); points never drift off the arms. */
  swirl: 0.025,
  /** Colour exposure at `referenceCount` points; other counts scale by (reference ÷ count)^`exposureFalloff`. */
  exposure: 0.34,
  referenceCount: 94_000,
  exposureFalloff: 0.7,
} as const;

/** Two faint, distant galaxies behind the Arrival (§B Scene 1). */
export const DISTANT_GALAXIES = [
  { offset: [-620, 260, -1500], radius: 150, tilt: [1.1, 0.3, 0.4], seed: 71, share: 0.02 },
  { offset: [900, -180, -1300], radius: 100, tilt: [-0.7, 1.2, 0.1], seed: 72, share: 0.012 },
] as const;

/**
 * Portrait sheet layout (§L.1, §L.4). Mirrors the `sheet` variant in app/globals.css: same query, and the sheet
 * line at 55 % of the viewport height (`sheet:pt-[55svh]` in SceneSection).
 */
export const SHEET = {
  query: "(max-aspect-ratio: 4/5)",
  /** Where a sheet's top edge sits, as a share of the viewport height. */
  topShare: 0.55,
} as const;

/** Focus mode (§G.2, §G.4). */
export const FOCUS = {
  /** Camera distance = object radius ÷ sin(vertical FOV ÷ 2) × this margin. */
  margin: 2.4,
  /** Horizontal FOV of focus poses, degrees. */
  hFov: 56,
  /** Landscape: the object sits this share of the half-width right of centre, clear of the plate (§K.4). */
  lateralShift: 0.42,
  /** Portrait: the object sits this share of the half-height above centre (§L.4: heroes in the upper 55 %). */
  verticalShift: 0.38,
  /** Scrolling this share of the viewport height away from where focus began releases it (§G.4). */
  releaseScroll: 0.15,
  /** A press counts as a tap or click under this travel, in CSS pixels (§F.4). */
  tapTravelPx: 10,
  /** …and, for touch and pen, under this duration (§L.5): a held finger is a scroll starting, not a tap. */
  tapMaxMs: 300,
} as const;

/** Region life cycle (§F.5). How many neighbours stay mounted is per tier (`mountedRegions` in config/quality.ts). */
export const REGIONS = {
  /** `uFade` 0 → 1 once a region's shaders have compiled (motion token `regionFade`). */
  fadeSeconds: 0.6,
} as const;
