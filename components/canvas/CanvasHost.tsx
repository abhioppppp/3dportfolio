"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect } from "react";
import { QUALITY_TIERS } from "@/config/quality";
import { ENGINE } from "@/config/world";
import { FINE_POINTER_QUERY, REDUCED_MOTION_QUERY, readDeviceSignals } from "@/lib/quality/capabilities";
import { guessTier } from "@/lib/quality/tier";
import { useEnvStore, type EngineStatus } from "@/stores/env";
import { CanvasErrorBoundary } from "./CanvasErrorBoundary";
import { renderGate } from "./engine/renderGate";

const Experience = dynamic(() => import("./Experience"), { ssr: false });

const MOUNTED: readonly EngineStatus[] = ["loading", "ready"];

/** Picks the engine path after mount (docs/BLUEPRINT.md §D.3, §J.5, §L.3). */
function detect() {
  const signals = readDeviceSignals();
  const guess = guessTier(signals);
  const reducedMotion = window.matchMedia(REDUCED_MOTION_QUERY).matches;
  const finePointer = window.matchMedia(FINE_POINTER_QUERY).matches;
  const base = { reducedMotion, finePointer, tier: guess.tier, tierReason: guess.reason };

  if (guess.tier === "static") {
    useEnvStore.setState({ ...base, engine: "unsupported", engineNote: "This device cannot show the 3D view." });
    return;
  }
  const dpr = Math.min(QUALITY_TIERS[guess.tier].dpr[1], window.devicePixelRatio || 1);
  if (guess.deferEngine) {
    useEnvStore.setState({ ...base, dpr, engine: "deferred", engineNote: null });
    return;
  }
  useEnvStore.setState({ ...base, dpr, engine: "loading", engineNote: null });
}

function remount() {
  renderGate.reset();
  useEnvStore.setState((s) => ({ engine: "loading", engineNote: null, canvasKey: s.canvasKey + 1 }));
}

/**
 * Hosts the persistent, decorative canvas behind the document. Server render: the poster only. After mount:
 * capability checks, then the engine chunk loads via `next/dynamic` (`ssr: false`), unless WebGL2 is missing,
 * rendering is software-only, or Save-Data / 2G asks first. The canvas fades in over the poster on its first frame.
 */
export function CanvasHost() {
  const engine = useEnvStore((s) => s.engine);
  const note = useEnvStore((s) => s.engineNote);
  const canvasKey = useEnvStore((s) => s.canvasKey);

  useEffect(() => {
    detect();
    const motion = window.matchMedia(REDUCED_MOTION_QUERY);
    const onMotion = () => useEnvStore.setState({ reducedMotion: motion.matches });
    motion.addEventListener("change", onMotion);
    return () => motion.removeEventListener("change", onMotion);
  }, []);

  // §J.5: no spinner forever. If the engine has not drawn by the deadline, stay static and offer a retry.
  useEffect(() => {
    if (engine !== "loading") return;
    const id = window.setTimeout(() => {
      if (useEnvStore.getState().engine === "loading") {
        useEnvStore.setState({ engine: "error", engineNote: "The 3D view is taking too long to start." });
      }
    }, ENGINE.readyTimeoutMs);
    return () => window.clearTimeout(id);
  }, [engine, canvasKey]);

  const onError = useCallback(() => {
    useEnvStore.setState({ engine: "error", engineNote: "The 3D view could not start." });
  }, []);

  const mounted = MOUNTED.includes(engine);

  return (
    <>
      <div className="pointer-events-none fixed inset-0 -z-10 bg-void" aria-hidden="true" data-engine-status={engine}>
        {/* Poster: the void field. The Arrival still (AVIF) replaces it once the scene exists (Phase 4). */}
        {mounted && (
          <div
            className="absolute inset-0 transition-opacity ease-ui"
            style={{ opacity: engine === "ready" ? 1 : 0, transitionDuration: `${ENGINE.revealMs}ms` }}
          >
            <CanvasErrorBoundary key={canvasKey} onError={onError}>
              <Experience key={canvasKey} />
            </CanvasErrorBoundary>
          </div>
        )}
      </div>
      <EngineNotice engine={engine} note={note} />
    </>
  );
}

const ACTIONS: Partial<Record<EngineStatus, string>> = {
  deferred: "Load the 3D universe",
  lost: "Restore 3D",
  error: "Retry 3D",
};

/** A short, readable status line with the one action that helps (§J.5). Nothing while all is well. */
function EngineNotice({ engine, note }: { engine: EngineStatus; note: string | null }) {
  const action = ACTIONS[engine];
  if (!note && !action) return null;
  return (
    <div role="status" className="fixed bottom-4 left-4 z-10 max-w-[min(28rem,calc(100vw-2rem))] bg-void/82 px-4 py-3 text-sm text-dust">
      {note && <p>{note}</p>}
      {engine === "deferred" && <p>Data saver is on, so the 3D view waits for you.</p>}
      {action && (
        <button
          type="button"
          onClick={remount}
          className="mt-1 min-h-11 text-corona underline decoration-transparent underline-offset-4 transition-colors hover:decoration-corona focus-visible:decoration-corona"
        >
          {action}
        </button>
      )}
    </div>
  );
}
