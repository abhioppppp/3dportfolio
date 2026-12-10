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
