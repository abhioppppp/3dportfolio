"use client";

import "lenis/dist/lenis.css";
import Lenis from "lenis";
import { useEffect } from "react";
import { gsap, ScrollTrigger } from "@/lib/animation/gsap";
import { registerLenis } from "@/lib/animation/scroll";
import { FINE_POINTER_QUERY } from "@/lib/quality/capabilities";
import { useEnvStore } from "@/stores/env";

/**
 * Lenis smooth wheel scrolling for fine pointers only (docs/BLUEPRINT.md §D.1, §L.5); native scroll on touch and
 * under reduced motion. Stepped from GSAP's ticker (`autoRaf: false`), prioritised so ScrollTrigger and the camera
 * read this frame's scroll position in the same tick (§D.2). Renders nothing.
 */
export function SmoothScroll() {
  const reducedMotion = useEnvStore((s) => s.reducedMotion);

  useEffect(() => {
    const fine = window.matchMedia(FINE_POINTER_QUERY);
    let lenis: Lenis | null = null;
    const tick = (time: number) => lenis?.raf(time * 1000);

    const teardown = () => {
      if (!lenis) return;
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenis = null;
      registerLenis(null);
    };
    const setup = () => {
      teardown();
      if (!fine.matches || reducedMotion) return;
      lenis = new Lenis({ autoRaf: false, anchors: true });
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(tick, false, true);
      registerLenis(lenis);
    };

    setup();
    fine.addEventListener("change", setup);
    return () => {
      fine.removeEventListener("change", setup);
      teardown();
    };
  }, [reducedMotion]);

  return null;
}
