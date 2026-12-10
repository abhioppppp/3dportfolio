import type { SceneId } from "@/types/content";

/**
 * DOM ids shared by server sections and client islands. Kept apart from `journey.ts`, which imports the scene data,
 * so client islands can use them without bundling that data.
 */

/** Heading id for a scene section; nav jumps focus it. */
export const headingId = (id: SceneId) => `${id}-heading`;

/** Kinds of record that have a selectable object in the universe (docs/BLUEPRINT.md §F.4). */
export type FocusKind = "education" | "experience" | "project";

/** Id of the `<article>` that renders a record (both on `/` and `/quick`). */
export const articleId = (kind: FocusKind, recordId: string) => `${kind}-${recordId}`;

/** Id of a selectable object: the focus store, the 3D pick proxies and the DOM "Focus on …" buttons share it. */
export const focusId = (kind: FocusKind, recordId: string) => `${kind}:${recordId}`;

/**
 * Plate groups on the Achievements observatory ring (§B Scene 7). Leadership plates stand for the roles listed under
 * Experience, and academic plates for the results listed under Education (owner, 2026-12-10).
 */
export type PlateGroup = "academic" | "competitive" | "service" | "leadership";

/**
 * Ids that tie a DOM element (`data-marker`) to a decorative object in the universe: hovering or focusing either one
 * highlights both. Read by the region that draws the object; nothing else depends on them.
 */
export const markerId = {
  origin: (id: string) => `origin:${id}`,
  plates: (group: PlateGroup) => `plates:${group}`,
  string: (id: string) => `string:${id}`,
} as const;
