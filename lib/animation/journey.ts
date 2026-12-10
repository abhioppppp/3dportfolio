import type { SceneId } from "@/types/content";

/** Id of the element wrapping every scene section; the journey ScrollTrigger spans it. */
export const JOURNEY_ID = "journey";

/**
 * Maps scroll position onto camera-path progress (docs/BLUEPRINT.md §D.4). Positions are measured from the real
 * sections on every ScrollTrigger refresh, so long content (or a narrow screen) never breaks the pacing.
 *
 * A keyframe scene's segment runs from the scroll position where its section's top reaches the viewport top to
 * where the next keyframe scene's does, split evenly between its keyframes when it has waypoints. The camera dwells
 * for the first `dwellFraction` of each part, then flies, arriving as the next part begins. Scenes without keyframes (not built yet) hold the previous keyframe.
 * All positions are scroll offsets in px; progress is in keyframe units.
 */
export interface JourneySection {
  id: SceneId;
  /** Scroll offset at which the section's top meets the viewport top, clamped to the journey's scroll range. */
  top: number;
  /** Index of the scene's first keyframe on the camera path, or null for a scene without camera keyframes. */
  keyframe: number | null;
  /** Keyframes the scene has (main pose plus waypoints). Default 1 when `keyframe` is set. */
  keyframes?: number;
}

export interface JourneySegment {
  sceneId: SceneId;
  keyframe: number;
  start: number;
  /** End of the dwell, start of the flight (equals `end` for the last keyframe). */
  flightStart: number;
  end: number;
}

/**
 * Pure. `sections` in journey order; `scrollEnd` is the journey's last scroll offset. A scene with waypoints splits
 * its scroll range evenly, one sub-segment per keyframe, each with its own dwell and flight.
 */
export function buildJourneySegments(
  sections: readonly JourneySection[],
  scrollEnd: number,
  dwellFraction: number,
): JourneySegment[] {
  const keyed = sections.filter((s): s is JourneySection & { keyframe: number } => s.keyframe !== null);
  return keyed.flatMap((s, i) => {
    const next = keyed[i + 1];
    const end = next ? next.top : Math.max(s.top, scrollEnd);
    const n = Math.max(1, s.keyframes ?? 1);
    return Array.from({ length: n }, (_, j) => {
      const subStart = s.top + ((end - s.top) * j) / n;
      const subEnd = s.top + ((end - s.top) * (j + 1)) / n;
      // The very last keyframe has nowhere to fly: it dwells to the end.
      const last = !next && j === n - 1;
      const flightStart = last ? subEnd : subStart + (subEnd - subStart) * dwellFraction;
      return { sceneId: s.id, keyframe: s.keyframe + j, start: subStart, flightStart, end: subEnd };
    });
  });
}

/** Pure: camera progress at a scroll offset, with `ease` applied to each flight. */
export function progressAt(segments: readonly JourneySegment[], scroll: number, ease: (t: number) => number): number {
  for (const seg of segments) {
    if (scroll <= seg.flightStart) return seg.keyframe;
    if (scroll < seg.end) return seg.keyframe + ease((scroll - seg.flightStart) / (seg.end - seg.flightStart));
  }
  const last = segments[segments.length - 1];
  if (!last) return 0;
  return last.flightStart < last.end ? last.keyframe + 1 : last.keyframe;
}

/** Pure: the keyframe a scene shows without flights (reduced motion): its own, or the latest one before it. */
export function holdKeyframe(sections: readonly JourneySection[], id: SceneId): number {
  let held = 0;
  for (const s of sections) {
    if (s.keyframe !== null) held = s.keyframe;
    if (s.id === id) return held;
  }
  return held;
}

/** Scroll offsets (px) over which the ending plays: `start` < `end`, or null if there is no room. */
export interface EndingRange {
  start: number;
  end: number;
}

/**
 * Pure. The ending starts `startAfterViewports` viewport heights past the top of the last section and finishes at
 * the end of the journey's scroll range.
 */
export function endingRange(
  sections: readonly JourneySection[],
  scrollEnd: number,
  viewportHeight: number,
  startAfterViewports: number,
): EndingRange | null {
  const last = sections[sections.length - 1];
  if (!last) return null;
  const start = last.top + viewportHeight * startAfterViewports;
  return start < scrollEnd ? { start, end: scrollEnd } : null;
}

/** Pure: how far into the ending a scroll offset is, 0 to 1, eased in and out (smoothstep). */
export function endingAt(range: EndingRange | null, scroll: number): number {
  if (!range) return 0;
  const t = Math.min(1, Math.max(0, (scroll - range.start) / (range.end - range.start)));
  return t * t * (3 - 2 * t);
}
