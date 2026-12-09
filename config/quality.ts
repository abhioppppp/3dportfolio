/**
 * Quality tier settings (docs/BLUEPRINT.md §L.2). Starting points, calibrated on real devices in Phase 2.
 * The "static" tier renders no WebGL at all.
 */
export type QualityTier = "high" | "medium" | "low" | "static";
export type RenderTier = Exclude<QualityTier, "static">;

export interface TierSettings {
  dpr: [min: number, max: number];
  starfieldPoints: number;
  galaxyPoints: number;
  nebula: { mode: "live"; octaves: number } | { mode: "baked"; size: 512 | 1024 };
  /** 0 = full detail; each step picks a coarser LOD. */
  planetLodBias: 0 | 1 | 2;
  /** Fraction of satellites and instanced modules drawn. */
  instanceFraction: number;
  postProcessing: boolean;
  antialias: boolean;
  pointerParallax: boolean;
  /** Regions mounted ahead of / behind the current one. */
  mountedRegions: { behind: number; ahead: number };
  /** Stop rendering after this long with nothing changing. */
  idleSleepMs: number;
}

export const QUALITY_TIERS: Record<RenderTier, TierSettings> = {
  high: {
    dpr: [1, 2],
    starfieldPoints: 60_000,
    galaxyPoints: 200_000,
    nebula: { mode: "live", octaves: 4 },
    planetLodBias: 0,
    instanceFraction: 1,
    postProcessing: true,
    antialias: true,
    pointerParallax: true,
    mountedRegions: { behind: 1, ahead: 1 },
    idleSleepMs: 4000,
  },
  medium: {
    dpr: [1, 1.5],
    starfieldPoints: 30_000,
    galaxyPoints: 100_000,
    nebula: { mode: "baked", size: 1024 },
    planetLodBias: 1,
    instanceFraction: 0.75,
    postProcessing: false,
    antialias: true,
    pointerParallax: true,
    mountedRegions: { behind: 1, ahead: 1 },
    idleSleepMs: 3000,
  },
  low: {
    dpr: [1, 1.25],
    starfieldPoints: 12_000,
    galaxyPoints: 40_000,
    nebula: { mode: "baked", size: 512 },
    planetLodBias: 2,
    instanceFraction: 0.5,
    postProcessing: false,
    antialias: false,
    pointerParallax: false,
    mountedRegions: { behind: 0, ahead: 1 },
    idleSleepMs: 2000,
  },
};

/** Fall to the static tier if the low tier cannot hold this for the given window after warm-up. */
export const STATIC_FALLBACK = { minFps: 30, windowMs: 5000 } as const;
