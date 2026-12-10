/**
 * DOM elements of the focus overlay (docs/BLUEPRINT.md §K.6). `FocusOverlay` (DOM) registers them; the canvas-side
 * FocusController writes their geometry every drawn frame from projected positions: direct attribute writes, never
 * React state. A plain module object, so neither side imports the other's code.
 */
export const focusOverlayRefs: {
  leader: SVGPolylineElement | null;
  brackets: SVGPathElement | null;
  label: HTMLElement | null;
} = { leader: null, brackets: null, label: null };
