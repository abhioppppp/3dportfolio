import { create } from "zustand";
import type { QualityTier } from "@/config/quality";

/**
 * Engine lifecycle (docs/BLUEPRINT.md §J):
 * checking → loading → ready, or → unsupported / deferred (Save-Data) / static (too slow) / lost / error.
 */
export type EngineStatus = "checking" | "unsupported" | "deferred" | "loading" | "ready" | "lost" | "error" | "static";

export interface EnvState {
  engine: EngineStatus;
  /** Why the engine is not showing, in words a visitor can read. */
  engineNote: string | null;
  tier: QualityTier;
  tierReason: string;
  /** Current device pixel ratio cap chosen by the quality monitor, within the tier's range. */
  dpr: number;
  reducedMotion: boolean;
  finePointer: boolean;
  contextLosses: number;
  /** Bumped to remount the canvas (Retry / Restore). */
  canvasKey: number;
}

export const useEnvStore = create<EnvState>()(() => ({
  engine: "checking",
  engineNote: null,
  tier: "medium",
  tierReason: "not measured yet",
  dpr: 1,
  reducedMotion: false,
  finePointer: false,
  contextLosses: 0,
  canvasKey: 0,
}));
