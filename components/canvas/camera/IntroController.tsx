"use client";

import { motion } from "@/config/tokens";
import { gsap, useGSAP } from "@/lib/animation/gsap";
import { cameraRig } from "@/lib/animation/cameraRig";
import { useEnvStore } from "@/stores/env";

const INTERRUPT_EVENTS = ["wheel", "keydown", "pointerdown", "touchstart", "scroll"] as const;

/**
 * Opening push-in (docs/BLUEPRINT.md §G.3): tweens `cameraRig.introBlend` 0 → 1.
 *
 * The camera holds the intro pose from mount, and the tween starts on the first drawn frame (engine "ready"), as the
 * canvas begins its crossfade over the poster (§J.2 stage 4). Starting at mount instead spent the first second or
 * so of the push-in on shader compiles and an invisible canvas (Phase 9). Any scroll, key or press, before or
 * during the tween, ends it; the camera then damps to the rail pose from wherever it is. Skipped under reduced
 * motion and when the page did not load at the top.
 */
export function IntroController({ enabled }: { enabled: boolean }) {
  useGSAP(
    () => {
      if (!enabled || window.scrollY > 0 || cameraRig.progress > 0) {
        cameraRig.introBlend = 1;
        return;
      }
      cameraRig.introBlend = 0;
      let tween: gsap.core.Tween | null = null;
      let unsubscribe: (() => void) | null = null;

      const start = () => {
        unsubscribe?.();
        unsubscribe = null;
        tween = gsap.to(cameraRig, {
          introBlend: 1,
          duration: motion.intro.ms / 1000,
          ease: motion.intro.ease,
        });
      };
      const stopListening = () => {
        for (const type of INTERRUPT_EVENTS) window.removeEventListener(type, interrupt);
      };
      const interrupt = () => {
        unsubscribe?.();
        unsubscribe = null;
        tween?.kill();
        cameraRig.introBlend = 1;
        stopListening();
      };

      for (const type of INTERRUPT_EVENTS) window.addEventListener(type, interrupt, { passive: true });
      if (useEnvStore.getState().engine === "ready") start();
      else unsubscribe = useEnvStore.subscribe((s) => s.engine === "ready" && start());

      return () => {
        unsubscribe?.();
        stopListening();
        tween?.kill();
        cameraRig.introBlend = 1;
      };
    },
    { dependencies: [enabled] },
  );

  return null;
}
