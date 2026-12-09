"use client";

import { motion } from "@/config/tokens";
import { gsap, useGSAP } from "@/lib/animation/gsap";
import { cameraRig } from "@/lib/animation/cameraRig";

const INTERRUPT_EVENTS = ["wheel", "keydown", "pointerdown", "touchstart", "scroll"] as const;

/**
 * Opening push-in (docs/BLUEPRINT.md §G.3): tweens `cameraRig.introBlend` 0 → 1 when the canvas first mounts.
 * Any scroll, key or press ends it; the camera then damps to the rail pose from wherever it is.
 * Skipped under reduced motion and when the page did not load at the top.
 */
export function IntroController({ enabled }: { enabled: boolean }) {
  useGSAP(
    () => {
      if (!enabled || window.scrollY > 0 || cameraRig.progress > 0) {
        cameraRig.introBlend = 1;
        return;
      }
      cameraRig.introBlend = 0;
      const tween = gsap.to(cameraRig, {
        introBlend: 1,
        duration: motion.intro.ms / 1000,
        ease: motion.intro.ease,
      });
      const interrupt = () => {
        tween.kill();
        cameraRig.introBlend = 1;
        for (const type of INTERRUPT_EVENTS) window.removeEventListener(type, interrupt);
      };
      for (const type of INTERRUPT_EVENTS) window.addEventListener(type, interrupt, { passive: true });
      return () => {
        for (const type of INTERRUPT_EVENTS) window.removeEventListener(type, interrupt);
        cameraRig.introBlend = 1;
      };
    },
    { dependencies: [enabled] },
  );

  return null;
}
