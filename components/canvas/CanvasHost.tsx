"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { QUALITY_TIERS } from "@/config/quality";
import { ENGINE } from "@/config/world";
import { links } from "@/data";
import { FINE_POINTER_QUERY, readDeviceSignals } from "@/lib/quality/capabilities";
import { guessTier } from "@/lib/quality/tier";
import { useEnvStore, type EngineStatus } from "@/stores/env";
import { useSettingsStore, type QualityOverride } from "@/stores/settings";
import { CanvasErrorBoundary } from "./CanvasErrorBoundary";
import { renderGate } from "./engine/renderGate";

const Experience = dynamic(() => import("./Experience"), { ssr: false });

const MOUNTED: readonly EngineStatus[] = ["loading", "ready"];
/** No 3D for the rest of the visit (or until Settings changes): the portrait layout closes its windows (globals.css). */
const NO_SCENE: readonly EngineStatus[] = ["unsupported", "static"];

/**
 * Picks the engine path after mount (docs/BLUEPRINT.md §D.3, §J.5, §L.3). A manual Quality setting wins over the
 * guess (and over Save-Data, since the visitor chose it), but cannot conjure WebGL2 where there is none.
 */
function detect(quality: QualityOverride) {
  const signals = readDeviceSignals();
  const guess = guessTier(signals);
  const finePointer = window.matchMedia(FINE_POINTER_QUERY).matches;
  const manual = quality !== "auto";
  const tier = manual && signals.webgl2 ? quality : guess.tier;
  const base = { finePointer, tier, tierReason: manual ? "chosen in Settings" : guess.reason };

  if (!signals.webgl2 || (!manual && tier === "static")) {
    useEnvStore.setState({ ...base, engine: "unsupported", engineNote: "This device cannot show the 3D view." });
    return;
  }
  if (tier === "static") {
    renderGate.block("static");
    useEnvStore.setState({ ...base, engine: "static", engineNote: "The 3D view is off. Turn it on in Settings." });
    return;
  }
  const dpr = Math.min(QUALITY_TIERS[tier].dpr[1], window.devicePixelRatio || 1);
  if (guess.deferEngine && !manual) {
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
  const quality = useSettingsStore((s) => s.quality);
  const firstRun = useRef(true);

  // Runs on mount and whenever Quality changes; a change remounts the canvas (counts and antialias are fixed per mount).
  useEffect(() => {
    if (!firstRun.current) {
      renderGate.reset();
      useEnvStore.setState((s) => ({ canvasKey: s.canvasKey + 1 }));
    }
    firstRun.current = false;
    detect(quality);
  }, [quality]);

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

  useEffect(() => {
    const root = document.documentElement;
    if (NO_SCENE.includes(engine)) root.dataset.scene3d = "off";
    else delete root.dataset.scene3d;
    // Controls that only act on the 3D view (`data-needs-3d`, globals.css) show while it runs.
    root.dataset.engine = engine;
  }, [engine]);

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

/** States that last for the visit and have no action: the visitor may dismiss them, since they cover content. */
const DISMISSIBLE: readonly EngineStatus[] = ["unsupported", "static"];

/**
 * A short, readable status line with the one action that helps (§J.5). Nothing while all is well. It sits in the
 * route map's gutter on desktop and above the scene bar (and under its sheet) on smaller screens.
 */
function EngineNotice({ engine, note }: { engine: EngineStatus; note: string | null }) {
  const [dismissedFor, setDismissedFor] = useState<EngineStatus | null>(null);
  const action = ACTIONS[engine];
  if ((!note && !action) || dismissedFor === engine) return null;
  return (
    <div
      role="status"
      className="fixed bottom-20 left-4 z-10 max-w-[min(28rem,calc(100vw-2rem))] border border-blue-giant/30 bg-void px-4 py-3 text-sm text-dust lg:bottom-4 lg:max-w-52"
    >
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
      {(engine === "unsupported" || engine === "static" || engine === "error") && (
        <p className="mt-1">
          For a plain one-page version, open the{" "}
          <a href={links.quickView.href} className="text-corona underline underline-offset-4">
            quick view
          </a>
          .
        </p>
      )}
      {DISMISSIBLE.includes(engine) && (
        <button
          type="button"
          onClick={() => setDismissedFor(engine)}
          className="mt-1 min-h-11 text-starlight underline decoration-blue-giant underline-offset-4 hover:decoration-corona"
        >
          Dismiss
        </button>
      )}
    </div>
  );
}
