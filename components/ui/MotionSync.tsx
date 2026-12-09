"use client";

import { useEffect } from "react";
import { REDUCED_MOTION_QUERY } from "@/lib/quality/capabilities";
import { useEnvStore } from "@/stores/env";
import { useSettingsStore } from "@/stores/settings";

/**
 * The one writer of the effective motion preference (docs/BLUEPRINT.md §M.5): the system setting, or "Reduced"
 * chosen in Settings. It sets `data-motion` on <html> for CSS and scroll helpers, and `reducedMotion` in the env
 * store for the engine. GSAP code still uses `gsap.matchMedia()` and adds the override (CLAUDE.md).
 */
export function MotionSync() {
  const override = useSettingsStore((s) => s.motion);

  useEffect(() => {
    const query = window.matchMedia(REDUCED_MOTION_QUERY);
    const apply = () => {
      const reduce = query.matches || override === "reduce";
      document.documentElement.dataset.motion = reduce ? "reduce" : "full";
      useEnvStore.setState({ reducedMotion: reduce });
    };
    apply();
    query.addEventListener("change", apply);
    return () => query.removeEventListener("change", apply);
  }, [override]);

  return null;
}
