import { create } from "zustand";
import type { SceneId } from "@/types/content";

/** Journey state the DOM reads through selectors (docs/BLUEPRINT.md §D.5). Never written per frame. */
export interface JourneyState {
  activeSceneId: SceneId;
}

export const useJourneyStore = create<JourneyState>()(() => ({ activeSceneId: "arrival" }));
