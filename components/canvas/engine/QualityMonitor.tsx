"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { PerformanceMonitor } from "@react-three/drei";
import { GPU_BUDGETS } from "@/config/budgets";
import { QUALITY_TIERS, STATIC_FALLBACK, type RenderTier } from "@/config/quality";
import { ENGINE } from "@/config/world";
import { stepDown } from "@/lib/quality/tier";
import { useEnvStore } from "@/stores/env";
import { renderGate } from "./renderGate";

/** drei's defaults: 10 samples of 250 ms per verdict. */
const ITERATIONS = 10;
const SAMPLE_MS = 250;
const VERDICT_MS = ITERATIONS * SAMPLE_MS;
const DPR_STEP = 0.25;
/** Direction changes before the setting is locked (§L.3: flipflops 3). */
const MAX_FLIPS = 3;
/** Inclines must clear this share of the target rate. */
const INCLINE_SHARE = 0.95;

/** Session state for the adaptation policy; plain module object, survives monitor remounts. */
const policy = { flips: 0, last: 0 as -1 | 0 | 1, lowFloorStrikes: 0, locked: false };

/** Applied outside the frame callback (CLAUDE.md: no state updates inside useFrame). */
function defer(fn: () => void) {
  queueMicrotask(fn);
}

function note(direction: -1 | 1) {
  if (policy.last !== 0 && policy.last !== direction) policy.flips++;
  policy.last = direction;
  if (policy.flips >= MAX_FLIPS) policy.locked = true;
}

/**
 * §L.3 step 2: on decline lower the DPR cap first, then step the tier down; on incline raise the DPR cap only
 * (never counts, which would regenerate geometry mid-session). If Low cannot hold its 30 fps floor for
 * STATIC_FALLBACK.windowMs, fall to the static experience.
 */
function onDecline() {
  defer(() => {
    note(-1);
    const { tier, dpr } = useEnvStore.getState();
    if (tier === "static") return;
    const [min] = QUALITY_TIERS[tier].dpr;
    if (dpr - DPR_STEP >= min - 1e-6) {
      useEnvStore.setState({ dpr: dpr - DPR_STEP });
      return;
    }
    if (dpr > min) {
      useEnvStore.setState({ dpr: min });
      return;
    }
    if (tier === "low") {
      policy.lowFloorStrikes++;
      if (policy.lowFloorStrikes * VERDICT_MS >= STATIC_FALLBACK.windowMs) {
        renderGate.block("static");
        useEnvStore.setState({
          engine: "static",
          tier: "static",
          engineNote: "3D paused to keep things smooth on this device.",
        });
      }
      return;
    }
    const next = stepDown(tier) as RenderTier;
    useEnvStore.setState({ tier: next, dpr: Math.min(dpr, QUALITY_TIERS[next].dpr[1]), tierReason: "measured frame rate" });
  });
}

function onIncline() {
  defer(() => {
    note(1);
    policy.lowFloorStrikes = 0;
    const { tier, dpr } = useEnvStore.getState();
    if (tier === "static") return;
    const max = Math.min(QUALITY_TIERS[tier].dpr[1], window.devicePixelRatio);
    if (dpr < max) useEnvStore.setState({ dpr: Math.min(max, dpr + DPR_STEP) });
  });
}

/**
 * Wraps drei's PerformanceMonitor. It samples inside useFrame, so a sleeping render gate would read as a low frame
 * rate; it is therefore mounted only while the gate draws continuously, after a warm-up, and never under reduced
 * motion (which renders on change only).
 */
export function QualityMonitor({ tier, enabled }: { tier: RenderTier; enabled: boolean }) {
  const awake = useSyncExternalStore(renderGate.subscribe, renderGate.isAwake, () => false);
  const [warm, setWarm] = useState(false);

  useEffect(() => {
    const id = window.setTimeout(() => setWarm(true), ENGINE.monitorWarmupMs);
    return () => window.clearTimeout(id);
  }, []);

  if (!enabled || !awake || !warm || policy.locked) return null;

  const budget = GPU_BUDGETS[tier];
  const bounds = (refreshRate: number): [number, number] => [
    budget.floorFps,
    Math.min(refreshRate, budget.targetFps) * INCLINE_SHARE,
  ];

  return (
    <PerformanceMonitor
      key={tier}
      iterations={ITERATIONS}
      ms={SAMPLE_MS}
      bounds={bounds}
      onDecline={onDecline}
      onIncline={onIncline}
    />
  );
}
