import type { Scene } from "@/types/content";

/** Id of the element wrapping every scene section; the journey ScrollTrigger spans it. */
export const JOURNEY_ID = "journey";

/**
 * Maps the journey's scroll onto camera-path progress (docs/BLUEPRINT.md §D.4).
 * The journey ScrollTrigger runs from the wrapper's top at the viewport top to its bottom at the viewport bottom,
 * so the scrollable distance is the sum of section heights minus one viewport. Scene i's segment starts when its
 * section's top reaches the viewport top: the camera arrives at keyframe i there, dwells, then flies to i + 1.
 * Times are fractions of the scrollable distance in [0, 1]; keyframes are indices on the camera path.
 */
export interface JourneySegment {
  sceneId: Scene["id"];
  /** Keyframe index of this scene on the camera path. */
  keyframe: number;
  start: number;
  /** End of the dwell, start of the flight to the next keyframe (equals `end` for the last scene). */
  flightStart: number;
  end: number;
}

/** Pure: only scenes with camera keyframes take part, in journey order. Section heights are in viewport heights. */
export function buildJourneySegments(scenes: readonly Scene[], dwellFraction: number): JourneySegment[] {
  const onPath = [...scenes].filter((s) => s.camera).sort((a, b) => a.order - b.order);
  const total = onPath.reduce((sum, s) => sum + s.scrollLength, 0);
  const scrollable = total - 1;
  if (onPath.length === 0 || scrollable <= 0) return [];

  const at = (vh: number) => Math.min(1, Math.max(0, vh / scrollable));
  let top = 0;
  return onPath.map((scene, i) => {
    const start = at(top);
    top += scene.scrollLength;
    const isLast = i === onPath.length - 1;
    const end = isLast ? 1 : at(top);
    const flightStart = isLast ? end : start + (end - start) * dwellFraction;
    return { sceneId: scene.id, keyframe: i, start, flightStart, end };
  });
}

