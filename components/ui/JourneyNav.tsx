"use client";

import { useEffect, useId, useMemo, useState } from "react";
import { scrollToScene } from "@/lib/animation/scroll";
import { useJourneyStore } from "@/stores/journey";
import type { SceneId } from "@/types/content";
import { SceneJump } from "./SceneJump";

export interface NavScene {
  id: SceneId;
  label: string;
}

/** A scene counts as current when it crosses this line, 45 % down the viewport. */
const ACTIVE_LINE_MARGIN = "-45% 0px -55% 0px";

function useActiveScene(ids: readonly SceneId[]) {
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) useJourneyStore.setState({ activeSceneId: entry.target.id as SceneId });
        }
      },
      { rootMargin: ACTIVE_LINE_MARGIN },
    );
    for (const id of ids) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, [ids]);
  return useJourneyStore((s) => s.activeSceneId);
}

function Chevron({ direction }: { direction: "up" | "down" | "left" | "right" }) {
  const rotate = { up: 180, down: 0, left: 90, right: -90 }[direction];
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4" style={{ transform: `rotate(${rotate}deg)` }}>
      <path d="M3.5 6l4.5 4.5L12.5 6" fill="none" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

/**
 * Primary navigation (docs/BLUEPRINT.md §G.6, §L.5). One `<nav>` landmark with two layouts:
 * desktop, a slim route map at the left edge (one node per scene, in journey order; numbering because the scenes
 * are a sequence); below `lg`, a bottom scene bar with previous / next and a "Scenes" list. The current scene's
 * link carries `aria-current="location"`. Every jump moves focus to the section heading.
 */
export function JourneyNav({ scenes }: { scenes: readonly NavScene[] }) {
  const ids = useMemo(() => scenes.map((s) => s.id), [scenes]);
  const active = useActiveScene(ids);
  const index = Math.max(0, ids.indexOf(active));
  const prev = scenes[index - 1];
  const next = scenes[index + 1];
  const current = scenes[index]!;
  const [sheetOpen, setSheetOpen] = useState(false);
  const sheetId = useId();

  useEffect(() => {
    if (!sheetOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSheetOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [sheetOpen]);

  const barButton =
    "flex min-h-12 min-w-12 items-center justify-center gap-2 px-3 text-sm text-starlight disabled:text-dust/50";

  return (
    <nav aria-label="Scenes" data-print="hide">
      {/* Desktop route map */}
      <ol className="fixed left-6 top-1/2 z-10 hidden -translate-y-1/2 lg:block">
        {scenes.map((s, i) => {
          const isCurrent = s.id === active;
          return (
            <li key={s.id} className="relative">
              {i < scenes.length - 1 && (
                <span aria-hidden="true" className="absolute left-[5px] top-7 h-[calc(100%-1rem)] w-px bg-blue-giant/40" />
              )}
              <SceneJump
                to={s.id}
                aria-current={isCurrent ? "location" : undefined}
                className="group flex min-h-11 items-center gap-3 py-1 text-sm"
              >
                <span
                  aria-hidden="true"
                  className={`size-[11px] shrink-0 rounded-full border transition-colors ${
                    isCurrent ? "border-corona bg-corona" : "border-blue-giant bg-void group-hover:border-corona"
                  }`}
                />
                <span className={`tabular w-4 text-right ${isCurrent ? "text-corona" : "text-dust"}`}>{i + 1}</span>
                <span
                  className={`transition-colors ${isCurrent ? "text-starlight" : "text-dust group-hover:text-starlight"}`}
                >
                  {s.label}
                </span>
              </SceneJump>
            </li>
          );
        })}
      </ol>

      {/* Mobile and tablet scene bar */}
      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-blue-giant/30 bg-void pb-[env(safe-area-inset-bottom)] lg:hidden">
        {/* Always in the DOM (hidden when closed) so aria-controls points at a real element. */}
        <ol id={sheetId} hidden={!sheetOpen} className="border-b border-blue-giant/30 px-4 py-2">
            {scenes.map((s, i) => (
              <li key={s.id}>
                <SceneJump
                  to={s.id}
                  onNavigate={() => setSheetOpen(false)}
                  aria-current={s.id === active ? "location" : undefined}
                  className={`flex min-h-11 items-center gap-3 text-sm ${s.id === active ? "text-corona" : "text-starlight"}`}
                >
                  <span className="tabular w-4 text-right text-dust">{i + 1}</span>
                  {s.label}
                </SceneJump>
              </li>
            ))}
        </ol>
        <div className="flex items-center justify-between px-2">
          <button
            type="button"
            className={barButton}
            disabled={!prev}
            aria-label={prev ? `Previous scene: ${prev.label}` : "Previous scene"}
            onClick={() => prev && scrollToScene(prev.id)}
          >
            <Chevron direction="left" />
          </button>
          <button
            type="button"
            className={barButton}
            aria-expanded={sheetOpen}
            aria-controls={sheetId}
            onClick={() => setSheetOpen((o) => !o)}
          >
            <span className="tabular text-dust">{index + 1}</span>
            <span>{current.label}</span>
            <span className="sr-only">: show all scenes</span>
            <Chevron direction={sheetOpen ? "down" : "up"} />
          </button>
          <button
            type="button"
            className={barButton}
            disabled={!next}
            aria-label={next ? `Next scene: ${next.label}` : "Next scene"}
            onClick={() => next && scrollToScene(next.id)}
          >
            <Chevron direction="right" />
          </button>
        </div>
      </div>
    </nav>
  );
}
