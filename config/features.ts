/** Feature flags: site-wide switches that turn a whole feature off without touching its code. */
export const features = {
  /** T-21: no analytics now; a cookieless option behind this flag later. */
  analytics: false,
  /** T-09: Bloom + Vignette, on the tiers whose settings ask for it (High only, Phase 9). */
  postProcessing: true,
  /** T-17: synthesised sound, on by default for visitors since 2026-12-10, with the Sound toggle to turn it off. */
  audio: true,
} as const;
// The build-time GitHub fetch (T-15) has no flag here: GITHUB_FETCH=off in the environment makes the build use the
// committed snapshot only.
