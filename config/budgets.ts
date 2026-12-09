/**
 * Performance budgets (docs/BLUEPRINT.md §N.1). Read by CI scripts from Phase 10 and by dev logging from Phase 2.
 * Sizes are compressed kilobytes.
 */
export const JS_BUDGETS_KB = {
  /** Raised from 170 on 2026-12-09 (owner): Next 16.5 + React 19.3 alone measure about 172 KB. */
  routeInitial: 185,
  experienceChunk: 300,
  regionChunk: 40,
  postfxChunk: 60,
  quickTotal: 50,
} as const;

export const TRANSFER_BUDGETS_KB = {
  beforeEngine: 250,
  scene1: { desktop: 900, tablet: 800, mobile: 700 },
} as const;

export const WEB_VITALS = {
  lcpMs: { desktop: 1500, tablet: 2000, mobile: 2500 },
  firstFrameMs: { desktop: 2500, tablet: 3500, mobile: 4500 },
  cls: 0.05,
  inpMs: { desktop: 150, tablet: 200, mobile: 200 },
} as const;

export const GPU_BUDGETS = {
  high: { targetFps: 60, floorFps: 50, drawCalls: 100, triangles: 500_000, points: 260_000, textureMB: 96 },
  medium: { targetFps: 60, floorFps: 40, drawCalls: 80, triangles: 300_000, points: 130_000, textureMB: 64 },
  low: { targetFps: 60, floorFps: 30, drawCalls: 50, triangles: 150_000, points: 52_000, textureMB: 32 },
} as const;

export const CPU_BUDGETS = {
  scriptMsPerFrame: { desktop: 4, mobile: 8 },
  heapMB: { desktop: 150, mobile: 100 },
  longTaskMs: 50,
  regionWarmupMs: 100,
} as const;
