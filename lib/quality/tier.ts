import type { QualityTier, RenderTier } from "@/config/quality";

/** What the browser tells us before the engine loads (docs/BLUEPRINT.md §L.3, step 1). */
export interface DeviceSignals {
  webgl2: boolean;
  /** Context creation succeeded only without `failIfMajorPerformanceCaveat` (software rendering). */
  majorPerformanceCaveat: boolean;
  coarsePointer: boolean;
  /** Shorter viewport side in CSS px. */
  shortSide: number;
  hardwareConcurrency?: number;
  /** GiB, Chromium only. */
  deviceMemory?: number;
  saveData: boolean;
  /** Network Information API `effectiveType`, Chromium only. */
  effectiveType?: string;
  /** Unmasked GPU renderer string where exposed; a weak hint only. */
  gpuRenderer?: string;
}

export interface TierGuess {
  tier: QualityTier;
  /** Save-Data or a 2G connection: ask before downloading the engine (§J.5). */
  deferEngine: boolean;
  reason: string;
}

const SOFTWARE_GPU = /swiftshader|llvmpipe|softpipe|software|microsoft basic render/i;
const INTEGRATED_GPU = /intel|(uhd|iris|hd) graphics|radeon\(tm\) graphics|vega \d+ graphics/i;
const PHONE_SHORT_SIDE = 768;
const MODEST_CORES = 4;
const MODEST_MEMORY_GB = 4;

/** Pure: an initial tier from device signals. Runtime measurement (PerformanceMonitor) refines it. */
export function guessTier(s: DeviceSignals): TierGuess {
  const deferEngine = s.saveData || s.effectiveType === "2g" || s.effectiveType === "slow-2g";
  const guess = (tier: QualityTier, reason: string): TierGuess => ({ tier, deferEngine, reason });

  if (!s.webgl2) return guess("static", "WebGL2 unavailable");
  if (s.majorPerformanceCaveat || (s.gpuRenderer && SOFTWARE_GPU.test(s.gpuRenderer))) {
    return guess("static", "software rendering");
  }
  if (s.coarsePointer && s.shortSide < PHONE_SHORT_SIDE) return guess("low", "phone-sized touch device");
  if (deferEngine) return guess("low", "data saver or slow connection");
  if (s.coarsePointer) return guess("medium", "tablet-sized touch device");
  if (
    (s.hardwareConcurrency !== undefined && s.hardwareConcurrency <= MODEST_CORES) ||
    (s.deviceMemory !== undefined && s.deviceMemory <= MODEST_MEMORY_GB)
  ) {
    return guess("medium", "modest CPU or memory");
  }
  if (s.gpuRenderer && INTEGRATED_GPU.test(s.gpuRenderer)) return guess("medium", "integrated GPU");
  return guess("high", "desktop-class device");
}

const ORDER: RenderTier[] = ["high", "medium", "low"];

/** The next tier down, or "static" below low. */
export function stepDown(tier: QualityTier): QualityTier {
  if (tier === "static") return "static";
  return ORDER[ORDER.indexOf(tier) + 1] ?? "static";
}
