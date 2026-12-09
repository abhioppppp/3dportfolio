"use client";

import dynamic from "next/dynamic";

/**
 * GSAP, ScrollTrigger and Lenis are not needed for first paint (content is server-rendered and native scroll works
 * from the start), so they load as their own chunk after hydration, keeping them out of the route's initial JS.
 */
const SmoothScroll = dynamic(() => import("./SmoothScroll").then((m) => m.SmoothScroll), { ssr: false });
const JourneyScroll = dynamic(() => import("./JourneyScroll").then((m) => m.JourneyScroll), { ssr: false });

export function ScrollIslands() {
  return (
    <>
      <SmoothScroll />
      <JourneyScroll />
    </>
  );
}
