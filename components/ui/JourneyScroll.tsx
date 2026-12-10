"use client";

import { DWELL_FRACTION, FLIGHT_EASE } from "@/config/world";
import { cameraRig } from "@/lib/animation/cameraRig";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/animation/gsap";
import {
  buildJourneySegments,
  holdKeyframe,
  JOURNEY_ID,
  progressAt,
  type JourneySection,
  type JourneySegment,
} from "@/lib/animation/journey";
import { journeyScenes, keyframeCount, keyframeIndex } from "@/lib/content/journey";
import { FULL_MOTION_QUERY, REDUCED_MOTION_QUERY } from "@/lib/quality/capabilities";
import { useSettingsStore } from "@/stores/settings";

/** Reads section positions (scroll offsets) from the DOM, clamped to the journey's range. */
function measure(start: number, end: number): JourneySection[] {
  return journeyScenes.map((scene) => {
    const el = document.getElementById(scene.id);
    const top = el ? el.getBoundingClientRect().top + window.scrollY : start;
    return {
      id: scene.id,
      top: Math.min(end, Math.max(start, top)),
      keyframe: keyframeIndex(scene.id),
      keyframes: keyframeCount(scene),
    };
  });
}

/**
 * Scroll is the single source of camera progress (docs/BLUEPRINT.md §D.4, §G.5). One ScrollTrigger spans the
 * journey; on every refresh it re-measures the sections, and on every update it maps the scroll offset to camera
 * progress (dwell, then an eased flight). Under reduced motion (system or Settings) there are no flights: the
 * camera cuts to the keyframe of the section in view (§M.5). Works whether or not the canvas loads.
 */
export function JourneyScroll() {
  const motion = useSettingsStore((s) => s.motion);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      // The conditions form runs only when at least one query matches, so both states are listed.
      mm.add({ reduce: REDUCED_MOTION_QUERY, full: FULL_MOTION_QUERY }, (context) => {
        const reduce = Boolean(context.conditions?.reduce) || motion === "reduce";
        cameraRig.snap = reduce;

        if (reduce) {
          const sections = measure(0, Number.POSITIVE_INFINITY);
          for (const scene of journeyScenes) {
            ScrollTrigger.create({
              trigger: `#${scene.id}`,
              start: "top center",
              end: "bottom center",
              onToggle: (self) => {
                if (self.isActive) cameraRig.progress = holdKeyframe(sections, scene.id);
              },
            });
          }
          return;
        }

        const ease = gsap.parseEase(FLIGHT_EASE);
        let segments: JourneySegment[] = [];
        const update = (scroll: number) => {
          cameraRig.progress = progressAt(segments, scroll, ease);
        };
        ScrollTrigger.create({
          trigger: `#${JOURNEY_ID}`,
          start: "top top",
          end: "bottom bottom",
          onRefresh: (self) => {
            segments = buildJourneySegments(measure(self.start, self.end), self.end, DWELL_FRACTION);
            update(self.scroll());
          },
          onUpdate: (self) => update(self.scroll()),
        });
      });

      // Fonts change section heights; re-measure once they settle (§G.5).
      void document.fonts.ready.then(() => ScrollTrigger.refresh());
      return () => mm.revert();
    },
    { dependencies: [motion], revertOnUpdate: true },
  );

  return null;
}
