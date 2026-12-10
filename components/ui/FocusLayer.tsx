"use client";

import { useEnvStore } from "@/stores/env";
import { releaseFocus, requestFocus, useFocusStore } from "@/stores/focus";
import type { SceneId } from "@/types/content";
import { focusOverlayRefs } from "./focusOverlayRefs";

export interface FocusItem {
  id: string;
  label: string;
  sceneId: SceneId;
}

export interface FocusLayerProps {
  /** Every selectable object, in section order. */
  items: readonly FocusItem[];
  /** "Back to galaxy" and friends, per scene. */
  backLabels: Partial<Record<SceneId, string>>;
}

/**
 * The DOM half of focus mode (docs/BLUEPRINT.md §K.6, §G.6): the leader line, focus brackets and hover label (drawn
 * by the canvas-side FocusController through `focusOverlayRefs`), and the focus bar with Previous, Next and Back.
 * Nothing renders until the 3D view is running.
 */
export function FocusLayer({ items, backLabels }: FocusLayerProps) {
  const ready = useEnvStore((s) => s.engine === "ready");
  if (!ready) return null;
  return (
    <>
      <FocusOverlay items={items} />
      <FocusBar items={items} backLabels={backLabels} />
    </>
  );
}

function FocusOverlay({ items }: { items: readonly FocusItem[] }) {
  const focusedId = useFocusStore((s) => s.focusedId);
  const hoveredId = useFocusStore((s) => s.hoveredId);
  const hovered = items.find((i) => i.id === hoveredId && i.id !== focusedId);
  return (
    <div aria-hidden="true" data-print="hide">
      {focusedId && (
        <svg className="pointer-events-none fixed inset-0 z-[1] h-full w-full">
          <polyline
            ref={(el) => {
              focusOverlayRefs.leader = el;
              return () => {
                focusOverlayRefs.leader = null;
              };
            }}
            fill="none"
            stroke="var(--color-blue-giant)"
            strokeWidth="1"
            visibility="hidden"
          />
          <path
            ref={(el) => {
              focusOverlayRefs.brackets = el;
              return () => {
                focusOverlayRefs.brackets = null;
              };
            }}
            fill="none"
            stroke="var(--color-corona)"
            strokeWidth="1.5"
            visibility="hidden"
          />
        </svg>
      )}
      <div
        ref={(el) => {
          focusOverlayRefs.label = el;
          return () => {
            focusOverlayRefs.label = null;
          };
        }}
        className="pointer-events-none fixed left-0 top-0 z-[1] border-l border-blue-giant bg-void/82 px-2 py-1 text-sm text-starlight"
        style={{ visibility: "hidden" }}
      >
        {hovered?.label}
      </div>
    </div>
  );
}

const barButton =
  "inline-flex min-h-11 items-center px-3 text-sm text-starlight underline decoration-transparent underline-offset-4 transition-colors hover:decoration-corona focus-visible:decoration-corona disabled:text-dust/50 disabled:no-underline";

/**
 * Shown while an object is focused. Previous / Next stay within the scene, in section order, and bring the next
 * record's article into view; Back (or Esc) returns the camera to the route.
 */
function FocusBar({ items, backLabels }: FocusLayerProps) {
  const focusedId = useFocusStore((s) => s.focusedId);
  const current = items.find((i) => i.id === focusedId);
  if (!current) return null;
  const siblings = items.filter((i) => i.sceneId === current.sceneId);
  const index = siblings.indexOf(current);
  const prev = siblings[index - 1];
  const next = siblings[index + 1];
  return (
    <div
      role="group"
      aria-label={`Focused: ${current.label}`}
      data-ui
      data-print="hide"
      className="fixed inset-x-4 bottom-20 z-20 flex flex-wrap items-center justify-between gap-x-2 border border-blue-giant/30 bg-void px-2 py-1 lg:inset-x-auto lg:bottom-6 lg:right-6"
    >
      <p className="px-3 text-sm text-starlight">{current.label}</p>
      <div className="flex items-center">
        {/* The label starts with the visible word (WCAG 2.5.3); a hidden span would add a stray space to the name. */}
        <button
          type="button"
          className={barButton}
          disabled={!prev}
          aria-label={prev ? `Previous: ${prev.label}` : "Previous"}
          onClick={() => prev && requestFocus(prev.id, "hud")}
        >
          Previous
        </button>
        <button
          type="button"
          className={barButton}
          disabled={!next}
          aria-label={next ? `Next: ${next.label}` : "Next"}
          onClick={() => next && requestFocus(next.id, "hud")}
        >
          Next
        </button>
        <button type="button" className={barButton} onClick={releaseFocus}>
          {backLabels[current.sceneId] ?? "Back"}
          <kbd className="ml-2 hidden border border-blue-giant/40 px-1 font-sans text-xs text-dust lg:inline">Esc</kbd>
        </button>
      </div>
    </div>
  );
}
