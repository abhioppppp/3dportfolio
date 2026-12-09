"use client";

import { DWELL_FRACTION, FLIGHT_EASE } from "@/config/world";
import { scenes } from "@/data";
import { cameraRig } from "@/lib/animation/cameraRig";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/animation/gsap";
import { buildJourneySegments, JOURNEY_ID } from "@/lib/animation/journey";
import { FULL_MOTION_QUERY, REDUCED_MOTION_QUERY } from "@/lib/quality/capabilities";

/**
 * Scroll is the single source of camera progress (docs/BLUEPRINT.md §D.4, §G.5). One scrubbed ScrollTrigger over the
 * journey drives a master timeline with a label per scene; each scene dwells, then flies to the next keyframe.
 * Under reduced motion there is no scrubbed flight: the camera cuts to the keyframe of the section in view (§M.5).
 * Works whether or not the canvas ever loads. Renders nothing.
 */
export function JourneyScroll() {
  useGSAP(() => {
    const segments = buildJourneySegments(scenes, DWELL_FRACTION);
    if (segments.length === 0) return;
    const mm = gsap.matchMedia();

    // The conditions form runs only when at least one query matches, so both states are listed.
    mm.add({ reduce: REDUCED_MOTION_QUERY, full: FULL_MOTION_QUERY }, (context) => {
      const reduce = Boolean(context.conditions?.reduce);
      cameraRig.snap = reduce;

      if (reduce) {
        for (const seg of segments) {
          ScrollTrigger.create({
            trigger: `#${seg.sceneId}`,
            start: "top center",
            end: "bottom center",
            onToggle: (self) => {
              if (self.isActive) cameraRig.progress = seg.keyframe;
            },
          });
        }
        return;
      }

      const tl = gsap.timeline({
        defaults: { ease: FLIGHT_EASE, immediateRender: false },
        scrollTrigger: { trigger: `#${JOURNEY_ID}`, start: "top top", end: "bottom bottom", scrub: true },
      });
      for (const seg of segments) {
        tl.addLabel(seg.sceneId, seg.start);
        if (seg.end > seg.flightStart) {
          tl.fromTo(
            cameraRig,
            { progress: seg.keyframe },
            { progress: seg.keyframe + 1, duration: seg.end - seg.flightStart },
            seg.flightStart,
          );
        }
      }
      // Pad to exactly 1 so timeline time equals the scroll fraction the segments were built in.
      tl.set({}, {}, 1);
    });

    // Fonts change section heights; re-measure once they settle (§G.5).
    void document.fonts.ready.then(() => ScrollTrigger.refresh());
    return () => mm.revert();
  });

  return null;
}
