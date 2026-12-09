"use client";

import "lenis/dist/lenis.css";
import Lenis from "lenis";
import { useEffect } from "react";
import { gsap, ScrollTrigger } from "@/lib/animation/gsap";
import { FINE_POINTER_QUERY, REDUCED_MOTION_QUERY } from "@/lib/quality/capabilities";

/**
 * Lenis smooth wheel scrolling for fine pointers only (docs/BLUEPRINT.md §D.1, §L.5); native scroll on touch and
 * under reduced motion. Stepped from GSAP's ticker (`autoRaf: false`), prioritised so ScrollTrigger and the camera
 * read this frame's scroll position in the same tick (§D.2). Renders nothing.
 */
export function SmoothScroll() {
  useEffect(() => {
    const fine = window.matchMedia(FINE_POINTER_QUERY);
    const reduce = window.matchMedia(REDUCED_MOTION_QUERY);
    let lenis: Lenis | null = null;
    const tick = (time: number) => lenis?.raf(time * 1000);

    const teardown = () => {
      if (!lenis) return;
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenis = null;
    };
    const setup = () => {
      teardown();
      if (!fine.matches || reduce.matches) return;
      lenis = new Lenis({ autoRaf: false, anchors: true });
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(tick, false, true);
    };

    setup();
    fine.addEventListener("change", setup);
    reduce.addEventListener("change", setup);
    return () => {
      fine.removeEventListener("change", setup);
      reduce.removeEventListener("change", setup);
      teardown();
    };
  }, []);

  return null;
}
