"use client";

import { scrollToScene } from "@/lib/animation/scroll";
import type { SceneId } from "@/types/content";

/**
 * "Enter the universe" (§J.4): an invitation, not a gate. It scrolls to the next scene, so the camera flight is the
 * ordinary scroll-driven one; scrolling instead works just as well.
 */
export function EnterButton({ to, label, className }: { to: SceneId; label: string; className?: string }) {
  return (
    <button type="button" onClick={() => scrollToScene(to)} className={className}>
      {label}
    </button>
  );
}
