import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { QualityTier } from "@/config/quality";

/** "auto" = measured (§L.3). A manual choice is never overridden by Auto. "static" = no 3D. */
export type QualityOverride = "auto" | QualityTier;
/** "system" follows `prefers-reduced-motion`; "reduce" forces the reduced experience (§M.5). */
export type MotionOverride = "system" | "reduce";

export interface SettingsState {
  quality: QualityOverride;
  motion: MotionOverride;
  /** Sound arrives in Phase 8 (T-17: off by default, opt-in). Stored now so the shape is stable. */
  audioEnabled: boolean;
  setQuality: (quality: QualityOverride) => void;
  setMotion: (motion: MotionOverride) => void;
}

export const SETTINGS_STORAGE_KEY = "portfolio-settings";

/** Visitor settings, persisted to localStorage (docs/BLUEPRINT.md §D.5). */
export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      quality: "auto",
      motion: "system",
      audioEnabled: false,
      setQuality: (quality) => set({ quality }),
      setMotion: (motion) => set({ motion }),
    }),
    {
      name: SETTINGS_STORAGE_KEY,
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: ({ quality, motion, audioEnabled }) => ({ quality, motion, audioEnabled }),
    },
  ),
);
