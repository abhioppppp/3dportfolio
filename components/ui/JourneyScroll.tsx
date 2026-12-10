"use client";

import { useEffect } from "react";
import { DWELL_FRACTION, ENDING, FLIGHT_EASE } from "@/config/world";
import { anchorAt, offsetFor, type ScrollAnchor, type SectionBox } from "@/lib/animation/anchor";
import { cameraRig } from "@/lib/animation/cameraRig";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/animation/gsap";
import {
  buildJourneySegments,
  endingAt,
  endingRange,
  holdKeyframe,
  JOURNEY_ID,
  progressAt,
  type EndingRange,
  type JourneySection,
  type JourneySegment,
} from "@/lib/animation/journey";
import { journeyScenes, keyframeCount, keyframeIndex } from "@/lib/content/journey";
import { scrollToOffset } from "@/lib/animation/scroll";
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

/** Re-measuring waits until the layout has been still this long (ScrollTrigger.refresh is not free). */
const REFRESH_DEBOUNCE_MS = 150;

function sectionBoxes(): SectionBox[] {
  return journeyScenes.flatMap((scene) => {
    const el = document.getElementById(scene.id);
    if (!el) return [];
    const rect = el.getBoundingClientRect();
    return [{ id: scene.id, top: rect.top + window.scrollY, height: rect.height }];
  });
}

/**
 * Two layout guards (§Q Phase 6):
 * - The journey re-measures whenever its height changes, not only on resize: portrait windows closing when the 3D
 *   view turns off, a "Describe this scene" disclosure opening, late content.
 * - A change of width (a phone or tablet rotating) keeps the reader in the same place: the same section, the same
 *   share of the way through it. The place is recorded only while the width is unchanged, so the scroll events a
 *   browser fires while it re-lays out a rotation never overwrite it.
 */
function useLayoutGuards() {
  useEffect(() => {
    const journey = document.getElementById(JOURNEY_ID);
    if (!journey) return;
    let width = window.innerWidth;
    let anchor: ScrollAnchor | null = anchorAt(sectionBoxes(), window.scrollY);
    let frame = 0;
    let timer = 0;

    const record = () => {
      frame = 0;
      if (window.innerWidth === width) anchor = anchorAt(sectionBoxes(), window.scrollY);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(record);
    };
    const onResize = () => {
      if (window.innerWidth === width) return; // Height only: a mobile URL bar showing or hiding.
      width = window.innerWidth;
      const kept = anchor;
      requestAnimationFrame(() => {
        const top = kept ? offsetFor(kept, sectionBoxes()) : null;
        if (top !== null) scrollToOffset(top, { immediate: true });
        ScrollTrigger.refresh();
      });
    };
    // Only a real change of height: the observer also reports once when it starts, and a needless refresh resets the
    // scroll position, which would cut short a smooth jump already under way.
    let height = journey.offsetHeight;
    const observer = new ResizeObserver(() => {
      if (journey.offsetHeight === height) return;
      height = journey.offsetHeight;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => ScrollTrigger.refresh(), REFRESH_DEBOUNCE_MS);
    });

    observer.observe(journey);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
    };
  }, []);
}

/**
 * Scroll is the single source of camera progress (docs/BLUEPRINT.md §D.4, §G.5). One ScrollTrigger spans the
 * journey; on every refresh it re-measures the sections, and on every update it maps the scroll offset to camera
 * progress (dwell, then an eased flight). Under reduced motion (system or Settings) there are no flights: the
 * camera cuts to the keyframe of the section in view (§M.5). The same scroll drives the route-reveal ending
 * (`cameraRig.ending`). Works whether or not the canvas loads.
 */
export function JourneyScroll() {
  const motion = useSettingsStore((s) => s.motion);
  useLayoutGuards();

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      // The conditions form runs only when at least one query matches, so both states are listed.
      mm.add({ reduce: REDUCED_MOTION_QUERY, full: FULL_MOTION_QUERY }, (context) => {
        const reduce = Boolean(context.conditions?.reduce) || motion === "reduce";
        cameraRig.snap = reduce;

        if (reduce) {
          // No pull-back flight: past the middle of the ending, the camera cuts to the overview (§M.5).
          let range: EndingRange | null = null;
          const updateEnding = (scroll: number) => {
            cameraRig.ending = endingAt(range, scroll) >= 0.5 ? 1 : 0;
          };
          ScrollTrigger.create({
            trigger: `#${JOURNEY_ID}`,
            start: "top top",
            end: "bottom bottom",
            onRefresh: (self) => {
              range = endingRange(measure(self.start, self.end), self.end, window.innerHeight, ENDING.startAfterViewports);
              updateEnding(self.scroll());
            },
            onUpdate: (self) => updateEnding(self.scroll()),
          });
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
        let range: EndingRange | null = null;
        const update = (scroll: number) => {
          cameraRig.progress = progressAt(segments, scroll, ease);
          cameraRig.ending = endingAt(range, scroll);
        };
        ScrollTrigger.create({
          trigger: `#${JOURNEY_ID}`,
          start: "top top",
          end: "bottom bottom",
          onRefresh: (self) => {
            const sections = measure(self.start, self.end);
            segments = buildJourneySegments(sections, self.end, DWELL_FRACTION);
            range = endingRange(sections, self.end, window.innerHeight, ENDING.startAfterViewports);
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
