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
  /**
   * T-17, §I.1: on by default (owner, 2026-12-10), and one press of the Sound toggle turns it off. Browsers allow audio
   * only after a gesture, so sound starts on the visitor's first click, tap or key press, never on load.
   */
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
/** Equals `audio.defaultEnabled` in data/site.ts (a unit test checks); a copy here keeps data/ out of the client JS. */
export const DEFAULT_AUDIO_ENABLED = true;
/** v2: sound became on by default. Settings saved under v1 held `false` only because that was the old default. */
export const SETTINGS_VERSION = 2;

/** Brings settings saved by an older version up to date. Pure, so it is unit-tested. */
export function migrateSettings(persisted: unknown, version: number): unknown {
  if (version < 2 && persisted && typeof persisted === "object") {
    return { ...persisted, audioEnabled: DEFAULT_AUDIO_ENABLED };
  }
  return persisted;
}

/** Visitor settings, persisted to localStorage (docs/BLUEPRINT.md §D.5). */
export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      quality: "auto",
      motion: "system",
      audioEnabled: DEFAULT_AUDIO_ENABLED,
      volume: DEFAULT_VOLUME,
      setQuality: (quality) => set({ quality }),
      setMotion: (motion) => set({ motion }),
      setAudioEnabled: (audioEnabled) => set({ audioEnabled }),
      setVolume: (volume) => set({ volume: Math.min(1, Math.max(0, volume)) }),
    }),
    {
      name: SETTINGS_STORAGE_KEY,
      // Fields added later (volume) merge into older saved settings with their defaults; `migrate` handles the rest.
      version: SETTINGS_VERSION,
      migrate: migrateSettings as (persisted: unknown, version: number) => SettingsState,
      storage: createJSONStorage(() => localStorage),
      partialize: ({ quality, motion, audioEnabled, volume }) => ({ quality, motion, audioEnabled, volume }),
    },
  ),
);
