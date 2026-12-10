import { create } from "zustand";

/**
 * Selection in the universe (docs/BLUEPRINT.md §F.4, §G.4). DOM buttons, pick proxies and the HUD write it through
 * the actions below; the canvas-side FocusController turns it into camera moves. Discrete events only: nothing here
 * is written per frame. Ids come from `focusId` in lib/content/ids.ts.
 */
/** "dom": a Focus button in the record's own article. "canvas": a pick. "hud": Previous / Next in the focus bar. */
export type FocusOrigin = "dom" | "canvas" | "hud";

export interface FocusState {
  focusedId: string | null;
  /** Where the current focus came from: picks and the focus bar also bring the record's article into view. */
  origin: FocusOrigin | null;
  /** Fine pointers only. */
  hoveredId: string | null;
}

export const useFocusStore = create<FocusState>()(() => ({ focusedId: null, origin: null, hoveredId: null }));

export function requestFocus(id: string, origin: FocusOrigin): void {
  useFocusStore.setState({ focusedId: id, origin });
}

export function releaseFocus(): void {
  if (useFocusStore.getState().focusedId !== null) useFocusStore.setState({ focusedId: null, origin: null });
}

export function setHovered(id: string | null): void {
  if (useFocusStore.getState().hoveredId !== id) useFocusStore.setState({ hoveredId: id });
}
