/**
 * World, camera and engine constants (docs/BLUEPRINT.md §D.2, §G, §L). Scene units are arbitrary;
 * neighbouring scene regions sit roughly 500 units apart.
 */

export const CAMERA = {
  near: 0.5,
  far: 3000,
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

export interface StarShell {
  /** Share of the tier's star count. Shares sum to 1. */
  share: number;
  innerRadius: number;
  outerRadius: number;
  /** Point size range in scene units (attenuated by distance) before the brightness power law. */
  size: [min: number, max: number];
  /** Far shells move with the camera so the sky never runs out; near shells stay put and give parallax. */
  followCamera: boolean;
}

/** Starfield shells (§F.2). Near shell centred between the Arrival and Education keyframes. */
export const STARFIELD = {
  seed: 20261209,
  center: [160, -10, -240] as const,
  shells: [
    { share: 0.35, innerRadius: 140, outerRadius: 900, size: [1.4, 5], followCamera: false },
    { share: 0.65, innerRadius: 1100, outerRadius: 1700, size: [3, 11], followCamera: true },
  ] satisfies StarShell[],
  /** Twinkle amplitude, ≤ 15 % (§K.5). */
  twinkle: 0.15,
  /** Cap on point size in device pixels. */
  maxPointSizePx: 24,
} as const;
