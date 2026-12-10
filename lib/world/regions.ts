import { REGION_ANCHORS, type RegionId } from "@/config/world";
import { journeyScenes } from "@/lib/content/journey";

const isRegion = (id: string): id is RegionId => id in REGION_ANCHORS;

/** Regions in journey order (docs/BLUEPRINT.md §F.5). */
export const REGION_ORDER: readonly RegionId[] = journeyScenes.map((s) => s.id).filter(isRegion);

/** Pure: which regions to mount for the active scene and a tier's window (`mountedRegions`, §L.2). */
export function regionsToMount(active: string, window: { behind: number; ahead: number }): RegionId[] {
  const index = Math.max(0, REGION_ORDER.indexOf(active as RegionId));
  return REGION_ORDER.filter((_, i) => i >= index - window.behind && i <= index + window.ahead);
}
