import type { SceneId } from "@/types/content";

/**
 * Heading id for a scene section; nav jumps focus it. Kept apart from `journey.ts`, which imports the scene data,
 * so client islands can use it without bundling that data.
 */
export const headingId = (id: SceneId) => `${id}-heading`;
