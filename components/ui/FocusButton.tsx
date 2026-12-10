"use client";

import { useEnvStore } from "@/stores/env";
import { releaseFocus, requestFocus, useFocusStore } from "@/stores/focus";

/**
 * The DOM equivalent of selecting an object in the universe (docs/BLUEPRINT.md §F.4, §G.7): a toggle button in the
 * record's own article. Shown only once the 3D view is running, positioned absolutely so its arrival shifts no
 * layout. Its visible text "Focus" starts its accessible name ("Focus on Megabot").
 */
export function FocusButton({ id, label }: { id: string; label: string }) {
  const ready = useEnvStore((s) => s.engine === "ready");
  const pressed = useFocusStore((s) => s.focusedId === id);
  if (!ready) return null;
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={() => (pressed ? releaseFocus() : requestFocus(id, "dom"))}
      className={`absolute right-0 top-0 inline-flex min-h-11 items-center gap-2 px-2 text-sm transition-colors duration-[var(--duration-micro)] ${
        pressed ? "text-corona" : "text-dust hover:text-starlight"
      }`}
    >
      <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4">
        <path
          d="M1.5 5V1.5H5M11 1.5h3.5V5M14.5 11v3.5H11M5 14.5H1.5V11"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.3"
        />
        {pressed && <circle cx="8" cy="8" r="2" fill="currentColor" />}
      </svg>
      <span>
        Focus<span className="sr-only"> on {label}</span>
      </span>
    </button>
  );
}
