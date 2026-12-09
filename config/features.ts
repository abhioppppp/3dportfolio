/** Feature flags. Each turns on in the phase noted. */
export const features = {
  /** T-21: no analytics now; a cookieless option behind this flag later. */
  analytics: false,
  /** T-09: Bloom + Vignette on the high tier, polish phase (Phase 9). */
  postProcessing: false,
  /** T-17: opt-in sound, Phase 8. */
  audio: false,
  /** T-15: build-time GitHub fetch, Phase 5. */
  githubFetch: false,
} as const;
