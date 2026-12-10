import { scenes } from "@/data";
import type { Scene } from "@/types/content";

/**
 * The scenes rendered on `/`, in journey order: all nine (the MVP set of decision T-07, plus the stretch scenes from
 * Phase 7). Shared by the server page, the route map and the journey ScrollTrigger so all three agree.
 */
export const journeyScenes: readonly Scene[] = [...scenes].sort((a, b) => a.order - b.order);

/** Scenes with camera keyframes, in journey order. */
export const keyframeScenes: readonly Scene[] = journeyScenes.filter((s) => s.camera);

/** Keyframes a scene contributes to the camera path: its main pose plus its waypoints (0 without a camera). */
export function keyframeCount(scene: Scene): number {
  return scene.camera ? 1 + (scene.camera.waypoints?.length ?? 0) : 0;
}

/** Index of a scene's first keyframe on the camera path, or null for a scene without keyframes. */
export function keyframeIndex(id: Scene["id"]): number | null {
  let index = 0;
  for (const s of keyframeScenes) {
    if (s.id === id) return index;
    index += keyframeCount(s);
  }
  return null;
}

export { headingId } from "./ids";

/**
 * Scenes whose 3D region exists. "Describe this scene" (§M.4) appears only for these, so the description never
 * names objects that are not on screen. All nine since Phase 7.
 */
export const builtRegions: ReadonlySet<Scene["id"]> = new Set<Scene["id"]>([
  "arrival",
  "origin",
  "education",
  "experience",
  "projects",
  "skills",
  "achievements",
  "beyond",
  "contact",
]);
