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
  /** T-17, §I.1: off by default, opt-in. On a return visit, sound resumes on the visitor's first click or key press. */
  audioEnabled: boolean;
  /** 0 to 1. */
  volume: number;
  setQuality: (quality: QualityOverride) => void;
  setMotion: (motion: MotionOverride) => void;
  setAudioEnabled: (audioEnabled: boolean) => void;
  setVolume: (volume: number) => void;
}

export const SETTINGS_STORAGE_KEY = "portfolio-settings";
/** Sound volume until the visitor changes it (§I.1). Here, not in config/audio.ts, to keep that out of the initial JS. */
export const DEFAULT_VOLUME = 0.8;

/** Visitor settings, persisted to localStorage (docs/BLUEPRINT.md §D.5). */
export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      quality: "auto",
      motion: "system",
      audioEnabled: false,
      volume: DEFAULT_VOLUME,
      setQuality: (quality) => set({ quality }),
      setMotion: (motion) => set({ motion }),
      setAudioEnabled: (audioEnabled) => set({ audioEnabled }),
      setVolume: (volume) => set({ volume: Math.min(1, Math.max(0, volume)) }),
    }),
    {
      name: SETTINGS_STORAGE_KEY,
      // Fields added later (volume) merge into older saved settings with their defaults, so no migration is needed.
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: ({ quality, motion, audioEnabled, volume }) => ({ quality, motion, audioEnabled, volume }),
    },
  ),
);
