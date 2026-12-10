"use client";

import type { ReactNode } from "react";
import { scrollToScene } from "@/lib/animation/scroll";
import type { SceneId } from "@/types/content";

interface SceneJumpProps {
  to: SceneId;
  className?: string;
  children: ReactNode;
  /** Called after the jump starts (e.g. to close the sheet the link sits in). */
  onNavigate?: () => void;
  "aria-current"?: "location";
  "aria-label"?: string;
  /** Ties the link to a decorative object in the universe (`markerId`, lib/content/ids.ts). */
  marker?: string;
}

/**
 * A link to a scene section that scrolls there (Lenis or native), moves focus to its heading and updates the hash
 * (§G.6). Without JavaScript it is a plain in-page link.
 */
export function SceneJump({ to, className, children, onNavigate, marker, ...aria }: SceneJumpProps) {
  return (
    <a
      href={`#${to}`}
      className={className}
      data-marker={marker}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        e.preventDefault();
        scrollToScene(to);
        onNavigate?.();
      }}
      {...aria}
    >
      {children}
    </a>
  );
}
