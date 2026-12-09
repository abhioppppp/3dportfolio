import type { SceneId } from "@/types/content";

/** Id of the element wrapping every scene section; the journey ScrollTrigger spans it. */
export const JOURNEY_ID = "journey";

/**
 * Maps scroll position onto camera-path progress (docs/BLUEPRINT.md §D.4). Positions are measured from the real
 * sections on every ScrollTrigger refresh, so long content (or a narrow screen) never breaks the pacing.
 *
 * A keyframe scene's segment runs from the scroll position where its section's top reaches the viewport top to
 * where the next keyframe scene's does. The camera dwells for the first `dwellFraction` of it, then flies, arriving
 * as the next section arrives. Scenes without keyframes (not built yet) hold the previous keyframe.
 * All positions are scroll offsets in px; progress is in keyframe units.
 */
export interface JourneySection {
  id: SceneId;
  /** Scroll offset at which the section's top meets the viewport top, clamped to the journey's scroll range. */
  top: number;
  /** Index on the camera path, or null for a scene without camera keyframes. */
  keyframe: number | null;
}

export interface JourneySegment {
  sceneId: SceneId;
  keyframe: number;
  start: number;
  /** End of the dwell, start of the flight (equals `end` for the last keyframe). */
  flightStart: number;
  end: number;
}

/** Pure. `sections` in journey order; `scrollEnd` is the journey's last scroll offset. */
export function buildJourneySegments(
  sections: readonly JourneySection[],
  scrollEnd: number,
  dwellFraction: number,
): JourneySegment[] {
  const keyed = sections.filter((s): s is JourneySection & { keyframe: number } => s.keyframe !== null);
  return keyed.map((s, i) => {
    const next = keyed[i + 1];
    const end = next ? next.top : Math.max(s.top, scrollEnd);
    const flightStart = next ? s.top + (end - s.top) * dwellFraction : end;
    return { sceneId: s.id, keyframe: s.keyframe, start: s.top, flightStart, end };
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
