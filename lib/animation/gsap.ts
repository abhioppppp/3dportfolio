"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { resumePendingJump } from "./scroll";

/**
 * GSAP setup, once per client (CLAUDE.md). Import gsap and ScrollTrigger from here so registration always runs first.
 * `lagSmoothing(0)`: Lenis and R3F are stepped from the ticker and must see real elapsed time (Lenis README);
 * the engine clamps its own deltas instead (ENGINE.maxDeltaSeconds).
 */
if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, useGSAP);
  gsap.ticker.lagSmoothing(0);
  // A refresh scrolls to the top and back to measure, which would strand a scene jump in flight (lib/animation/scroll.ts).
  ScrollTrigger.addEventListener("refresh", resumePendingJump);
}

export { gsap, ScrollTrigger, useGSAP };
