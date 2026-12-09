import { scenes } from "@/data";
import type { Scene } from "@/types/content";

/**
 * The scenes rendered on `/`, in journey order: the MVP set (decision T-07). Stretch scenes join in Phase 7.
 * Shared by the server page, the route map and the journey ScrollTrigger so all three agree.
 */
export const journeyScenes: readonly Scene[] = scenes.filter((s) => s.mvp).sort((a, b) => a.order - b.order);

/** Scenes with camera keyframes, in journey order; their index is the keyframe index on the camera path. */
export const keyframeScenes: readonly Scene[] = journeyScenes.filter((s) => s.camera);

export function keyframeIndex(id: Scene["id"]): number | null {
  const i = keyframeScenes.findIndex((s) => s.id === id);
  return i === -1 ? null : i;
}

export { headingId } from "./ids";

/**
 * Scenes whose 3D region exists. "Describe this scene" (§M.4) appears only for these, so the description never
 * names objects that are not on screen yet. Regions are added in Phase 4.
 */
export const builtRegions: ReadonlySet<Scene["id"]> = new Set<Scene["id"]>();
