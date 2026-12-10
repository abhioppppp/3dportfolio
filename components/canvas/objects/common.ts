"use client";

import { useEffect } from "react";
import { Color, IcosahedronGeometry, SphereGeometry, Vector3, type IUniform } from "three";
import { motion } from "@/config/tokens";
import type { RenderTier } from "@/config/quality";
import { gsap } from "@/lib/animation/gsap";
import type { Rgb } from "@/lib/utils/color";
import { useEnvStore } from "@/stores/env";
import { useFocusStore, type FocusState } from "@/stores/focus";
import type { Vec3 } from "@/types/content";
import { wakeEngine } from "../engine/TickerBridge";

/** Small helpers shared by the scene objects (docs/BLUEPRINT.md §F.1: shared geometry, uniforms, no hidden globals). */

/** "#rrggbb" (sRGB) → a linear three.js Color; three's colour management converts hex on input. */
export const linearColor = (hex: string) => new Color(hex);

export const toRgb = (c: Color): Rgb => [c.r, c.g, c.b];

export const vec3 = (v: Vec3) => new Vector3(v[0], v[1], v[2]);

/** A readonly Vec3 as the mutable tuple R3F props expect. */
export const tuple = (v: Vec3): [number, number, number] => [v[0], v[1], v[2]];

/** The render tier the canvas draws at. It can step down mid-session (QualityMonitor); readers re-render then. */
export function useRenderTier(): RenderTier {
  return useEnvStore((s) => (s.tier === "static" ? "low" : s.tier));
}

/** Shared unit spheres, created once (three caches the program; these share the vertex buffers too). */
const SPHERES: Record<0 | 1 | 2, SphereGeometry> = {
  0: new SphereGeometry(1, 96, 64),
  1: new SphereGeometry(1, 64, 40),
  2: new SphereGeometry(1, 40, 24),
};

/** Planet sphere for a tier's LOD bias (§L.2: High full detail, each lower tier one step coarser). */
export function planetSphere(lodBias: 0 | 1 | 2): SphereGeometry {
  return SPHERES[lodBias];
}

/** Low-poly sphere for invisible pick proxies (§F.4): raycast only, never drawn. */
export const PICK_GEOMETRY = new IcosahedronGeometry(1, 1);

/** Elements whose events belong to the DOM: a press there never selects or hovers an object behind it (§F.4). */
const UI_SELECTOR = "a, button, input, select, textarea, summary, label, nav, header, footer, [data-ui]";

export function isUiTarget(target: EventTarget | null): boolean {
  return target instanceof Element && target.closest(UI_SELECTOR) !== null;
}

/**
 * Tweens a highlight uniform (0 → 1) while its object is focused, and partly while hovered (§F.4). Subscribes to the
 * focus store outside React, so hover never re-renders the scene.
 */
export function useHighlight(id: string | undefined, uniform: IUniform<number>, hoverLevel = 0.55): void {
  useEffect(() => {
    if (!id) return;
    let tween: gsap.core.Tween | null = null;
    let current = -1;
    const apply = (s: FocusState) => {
      const goal = s.focusedId === id ? 1 : s.hoveredId === id ? hoverLevel : 0;
      if (goal === current) return;
      current = goal;
      tween?.kill();
      tween = gsap.to(uniform, { value: goal, duration: motion.ui.ms / 1000, ease: motion.ui.ease, onUpdate: wakeEngine });
    };
    apply(useFocusStore.getState());
    const unsubscribe = useFocusStore.subscribe(apply);
    return () => {
      unsubscribe();
      tween?.kill();
    };
  }, [id, uniform, hoverLevel]);
}
