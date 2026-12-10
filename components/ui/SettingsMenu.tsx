"use client";

import { useEffect, useId, useRef, useState } from "react";
import { announce } from "@/lib/a11y/announce";
import { useSettingsStore, type MotionOverride, type QualityOverride } from "@/stores/settings";

const QUALITY: { value: QualityOverride; label: string }[] = [
  { value: "auto", label: "Auto" },
  { value: "high", label: "High" },
  { value: "medium", label: "Medium" },
  { value: "low", label: "Low" },
  { value: "static", label: "Off (no 3D)" },
];

const MOTION: { value: MotionOverride; label: string }[] = [
  { value: "system", label: "Follow system setting" },
  { value: "reduce", label: "Reduced" },
];

/**
 * Settings (§G.6): motion, 3D quality and sound volume, persisted. Sound itself is turned on with its own toggle in the
 * HUD (§I.1). A disclosure panel with native controls: Esc or a click outside closes it and returns focus to the button.
 */
export function SettingsMenu() {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const button = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const quality = useSettingsStore((s) => s.quality);
  const motion = useSettingsStore((s) => s.motion);
  const setQuality = useSettingsStore((s) => s.setQuality);
  const setMotion = useSettingsStore((s) => s.setMotion);
  const volume = useSettingsStore((s) => s.volume);
  const setVolume = useSettingsStore((s) => s.setVolume);
  const volumeId = useId();

  useEffect(() => {
    if (!open) return;
    const close = (returnFocus: boolean) => {
      setOpen(false);
      if (returnFocus) button.current?.focus();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close(true);
    };
    const onPointer = (e: PointerEvent) => {
      const target = e.target as Node;
      if (!panel.current?.contains(target) && !button.current?.contains(target)) close(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    panel.current?.querySelector<HTMLInputElement>("input:checked")?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  const radio =
    "size-4 accent-[var(--color-corona)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-corona";

  return (
    <div className="relative">
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((o) => !o)}
        className="min-h-11 px-3 text-sm text-starlight underline decoration-transparent underline-offset-4 transition-colors hover:decoration-corona"
      >
        Settings
      </button>
      {open && (
        <div
          ref={panel}
          id={panelId}
          className="absolute right-0 top-full mt-2 w-72 space-y-5 border border-blue-giant/40 bg-void p-5 text-sm"
        >
          <fieldset className="space-y-2">
            <legend className="mb-2 font-medium text-starlight">Motion</legend>
            {MOTION.map((m) => (
              <label key={m.value} className="flex min-h-8 items-center gap-3 text-dust has-[:checked]:text-starlight">
                <input
                  type="radio"
                  name="motion"
                  value={m.value}
                  checked={motion === m.value}
                  onChange={() => {
                    setMotion(m.value);
                    announce(m.value === "reduce" ? "Reduced motion on" : "Motion follows your system setting");
                  }}
                  className={radio}
                />
                {m.label}
              </label>
            ))}
          </fieldset>
          <fieldset className="space-y-2">
            <legend className="mb-2 font-medium text-starlight">3D quality</legend>
            {QUALITY.map((q) => (
              <label key={q.value} className="flex min-h-8 items-center gap-3 text-dust has-[:checked]:text-starlight">
                <input
                  type="radio"
                  name="quality"
                  value={q.value}
                  checked={quality === q.value}
                  onChange={() => {
                    setQuality(q.value);
                    announce(q.value === "static" ? "3D view off" : `3D quality: ${q.label}`);
                  }}
                  className={radio}
                />
                {q.label}
              </label>
            ))}
          </fieldset>
          <div className="space-y-2">
            <label htmlFor={volumeId} className="flex justify-between font-medium text-starlight">
              Sound volume
              <span className="tabular font-normal text-dust">{Math.round(volume * 100)}%</span>
            </label>
            <input
              id={volumeId}
              type="range"
              min={0}
              max={100}
              step={5}
              value={Math.round(volume * 100)}
              aria-valuetext={`${Math.round(volume * 100)}%`}
              onChange={(e) => setVolume(Number(e.target.value) / 100)}
              className="h-8 w-full accent-[var(--color-corona)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-corona"
            />
          </div>
        </div>
      )}
    </div>
  );
}
