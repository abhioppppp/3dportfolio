"use client";

import { useEffect } from "react";
import { useThree } from "@react-three/fiber";
import { ENGINE } from "@/config/world";
import { gsap } from "@/lib/animation/gsap";
import { cameraRig } from "@/lib/animation/cameraRig";
import { useEnvStore } from "@/stores/env";
import { renderGate } from "./renderGate";

/** Frame counters for debugging and tests. Plain object: written by the bridge, read by RendererStats. */
export const engineFrames = { rendered: 0, ticks: 0 };

export const FIRST_FRAME_MARK = "first-3d-frame";

/** Keep drawing for the idle window: for tweens and other changes the camera does not cause. Same clock as `tick`. */
export function wakeEngine(): void {
  renderGate.wake(gsap.ticker.time * 1000);
}

const WAKE_EVENTS = ["pointermove", "pointerdown", "wheel", "keydown", "touchstart", "scroll", "resize"] as const;

/**
 * The single loop (docs/BLUEPRINT.md §D.2): GSAP's ticker steps R3F (`frameloop="never"`) through the render gate.
 * R3F 9.8 computes `delta = timestamp - clock.elapsedTime` in "never" mode, so `advance` takes seconds. The bridge
 * advances R3F's clock only while drawing, with each step clamped, so a sleep or a hidden tab never
 * produces a giant delta. Lenis (prioritised) and GSAP tweens run earlier in the same tick, so the camera reads this
 * frame's scroll progress.
 */
export function TickerBridge() {
  const advance = useThree((s) => s.advance);
  const get = useThree((s) => s.get);

  useEffect(() => {
    renderGate.reset();
    const wake = wakeEngine;
    for (const type of WAKE_EVENTS) window.addEventListener(type, wake, { passive: true });

    let lastTick: number | null = null;
    let first = true;

    const tick = (time: number) => {
      const dt = lastTick === null ? 0 : time - lastTick;
      lastTick = time;
      engineFrames.ticks++;
      if (!renderGate.shouldRender(time * 1000, cameraRig.settled)) return;
      // Continue R3F's own clock (also safe if this effect re-runs under StrictMode).
      advance(get().clock.elapsedTime + Math.min(dt, ENGINE.maxDeltaSeconds));
      engineFrames.rendered++;
      if (first) {
        first = false;
        performance.mark(FIRST_FRAME_MARK);
        useEnvStore.setState({ engine: "ready", engineNote: null });
      }
    };

    wake();
    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
      for (const type of WAKE_EVENTS) window.removeEventListener(type, wake);
    };
  }, [advance, get]);

  return null;
}
