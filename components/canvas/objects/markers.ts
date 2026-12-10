"use client";

import { useEffect } from "react";
import type { IUniform } from "three";
import { create } from "zustand";
import { motion } from "@/config/tokens";
import { gsap } from "@/lib/animation/gsap";
import { wakeEngine } from "../engine/TickerBridge";

/**
 * Decorative markers (docs/BLUEPRINT.md §B Scenes 2, 7, 8): a DOM element carrying `data-marker` and an object in the
 * universe with the same id (lib/content/ids.ts `markerId`). Hovering or focusing either highlights both; the DOM
 * element gets `data-active` for its own styling. Distinct from focus mode: markers never move the camera.
 *
 * All the code lives in the region chunks, so the page itself ships none of it: the DOM elements are plain
 * server-rendered markup, and these listeners attach once the first region that needs them mounts.
 */
interface MarkerState {
  /** The highlighted marker id, or null. */
  active: string | null;
}

export const useMarkerStore = create<MarkerState>()(() => ({ active: null }));

export function setActiveMarker(id: string | null): void {
  if (useMarkerStore.getState().active !== id) useMarkerStore.setState({ active: id });
}

/** Clears the marker only if it is still the active one (a late `out` must not cancel a newer `over`). */
export function clearMarker(id: string): void {
  if (useMarkerStore.getState().active === id) useMarkerStore.setState({ active: null });
}

const markerElement = (target: EventTarget | null) =>
  target instanceof Element ? target.closest<HTMLElement>("[data-marker]") : null;

function install(): () => void {
  const over = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const id = markerElement(e.target)?.dataset.marker;
    if (id) setActiveMarker(id);
  };
  const out = (e: PointerEvent) => {
    const el = markerElement(e.target);
    if (!el || (e.relatedTarget instanceof Node && el.contains(e.relatedTarget))) return;
    if (el.dataset.marker) clearMarker(el.dataset.marker);
  };
  const focusIn = (e: FocusEvent) => {
    const id = markerElement(e.target)?.dataset.marker;
    if (id) setActiveMarker(id);
  };
  const focusOut = (e: FocusEvent) => {
    const el = markerElement(e.target);
    if (!el || (e.relatedTarget instanceof Node && el.contains(e.relatedTarget))) return;
    if (el.dataset.marker) clearMarker(el.dataset.marker);
  };
  const reflect = ({ active }: MarkerState) => {
    for (const el of document.querySelectorAll<HTMLElement>("[data-marker][data-active]")) {
      if (el.dataset.marker !== active) delete el.dataset.active;
    }
    if (!active) return;
    for (const el of document.querySelectorAll<HTMLElement>(`[data-marker="${CSS.escape(active)}"]`)) el.dataset.active = "";
  };

  document.addEventListener("pointerover", over);
  document.addEventListener("pointerout", out);
  document.addEventListener("focusin", focusIn);
  document.addEventListener("focusout", focusOut);
  const unsubscribe = useMarkerStore.subscribe(reflect);
  // Regions load lazily: focus may already sit on a marker (a keyboard jump straight to the scene) before this runs.
  const focused = markerElement(document.activeElement)?.dataset.marker;
  if (focused) setActiveMarker(focused);
  return () => {
    document.removeEventListener("pointerover", over);
    document.removeEventListener("pointerout", out);
    document.removeEventListener("focusin", focusIn);
    document.removeEventListener("focusout", focusOut);
    unsubscribe();
    setActiveMarker(null);
    reflect({ active: null });
  };
}

let users = 0;
let teardown: (() => void) | null = null;

/** Attaches the shared document listeners while any region that uses markers is mounted (reference-counted). */
export function useDomMarkers(): void {
  useEffect(() => {
    if (users++ === 0) teardown = install();
    return () => {
      if (--users === 0) {
        teardown?.();
        teardown = null;
      }
    };
  }, []);
}

/**
 * Tweens `uniform` to `on` while marker `id` is active and back to `off` otherwise. Subscribes outside React, so a
 * highlight never re-renders the scene.
 */
export function useMarkerHighlight(id: string, uniform: IUniform<number>, [off, on]: readonly [number, number] = [0, 1]): void {
  useEffect(() => {
    let tween: gsap.core.Tween | null = null;
    let current = Number.NaN;
    const apply = ({ active }: MarkerState) => {
      const goal = active === id ? on : off;
      if (goal === current) return;
      current = goal;
      tween?.kill();
      tween = gsap.to(uniform, { value: goal, duration: motion.ui.ms / 1000, ease: motion.ui.ease, onUpdate: wakeEngine });
    };
    apply(useMarkerStore.getState());
    const unsubscribe = useMarkerStore.subscribe(apply);
    return () => {
      unsubscribe();
      tween?.kill();
    };
  }, [id, uniform, off, on]);
}
