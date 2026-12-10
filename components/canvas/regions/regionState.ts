import type { IUniform } from "three";
import type { RegionId } from "@/config/world";

/**
 * Mounted regions and their shared `uFade` uniforms. Written by `<Region>`, read by the debug snapshot
 * (`RendererStats`), so tests can tell a region that is still compiling from one that has faded in.
 */
export const regionFades = new Map<RegionId, IUniform<number>>();
