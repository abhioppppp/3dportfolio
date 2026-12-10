"use client";

import { useEffect, useId, useRef } from "react";
import { audioSupported, startAudio, useAudioRuntime } from "@/lib/audio/runtime";
import { useSettingsStore } from "@/stores/settings";

/** Gestures that browsers accept for starting audio (§I.1). */
const GESTURES = ["pointerup", "keydown", "touchend"] as const;

/** Shown, and read as the toggle's description, until sound first plays. */
export const SOUND_HINT = "Sound starts on your first click";

/** Four strings: level when sound is on, flat when off. Decorative; `aria-pressed` carries the state. */
const BARS = [0.55, 1, 0.75, 0.4];

/**
 * The sound toggle (docs/BLUEPRINT.md §I.1): always in the HUD on the universe page, on by default (owner, 2026-12-10).
 * While it is on and nothing has played yet, a hint says sound starts on the first click, and the visitor's first click,
 * tap or key press anywhere creates the AudioContext: never before a gesture. Pressing the toggle first turns sound off
 * without creating anything.
 */
export function SoundToggle() {
  const enabled = useSettingsStore((s) => s.audioEnabled);
  const setAudioEnabled = useSettingsStore((s) => s.setAudioEnabled);
  const status = useAudioRuntime((s) => s.status);
  const button = useRef<HTMLButtonElement>(null);
  const hintId = useId();

  const waiting = enabled && status !== "running";

  useEffect(() => {
    if (!waiting) return;
    const onGesture = (e: Event) => {
      // A press of the toggle itself turns sound off instead.
      if (e.target instanceof Node && button.current?.contains(e.target)) return;
      startAudio();
    };
    GESTURES.forEach((t) => window.addEventListener(t, onGesture, { capture: true }));
    return () => GESTURES.forEach((t) => window.removeEventListener(t, onGesture, { capture: true }));
  }, [waiting]);

  if (!audioSupported()) return null;

  // Only before the first start: once the context exists, a refused resume is retried silently on the next gesture.
  const showHint = enabled && status === "none";

  return (
    <div className="relative">
      <button
        ref={button}
        type="button"
        aria-pressed={enabled}
        aria-describedby={showHint ? hintId : undefined}
        onClick={() => {
          if (enabled) {
            setAudioEnabled(false);
          } else {
            startAudio();
            setAudioEnabled(true);
          }
        }}
        className="group inline-flex min-h-11 items-center gap-2 px-3 text-sm text-starlight underline decoration-transparent underline-offset-4 transition-colors hover:decoration-corona"
      >
        <span aria-hidden className="flex h-3.5 items-center gap-[3px]">
          {BARS.map((h, i) => (
            <span
              key={i}
              style={{ height: enabled ? `${h * 100}%` : "2px" }}
              className={`w-[2px] transition-[height,background-color] duration-[var(--duration-micro)] ${
                enabled ? "bg-corona" : "bg-dust"
              }`}
            />
          ))}
        </span>
        Sound
      </button>
      {showHint && (
        <p
          id={hintId}
          className="pointer-events-none absolute right-0 top-full mt-2 w-max max-w-[16rem] border border-blue-giant/40 bg-void px-3 py-2 text-sm text-dust"
        >
          {SOUND_HINT}
        </p>
      )}
    </div>
  );
}
