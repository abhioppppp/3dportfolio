"use client";

import { useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import { MathUtils, PerspectiveCamera, Vector3 } from "three";
import { breakpoints, motion } from "@/config/tokens";
import { FOCUS, SHEET } from "@/config/world";
import { gsap } from "@/lib/animation/gsap";
import { cameraRig } from "@/lib/animation/cameraRig";
import { scrollToOffset } from "@/lib/animation/scroll";
import { focusTargetById, type FocusTarget } from "@/lib/world/layout";
import { releaseFocus, useFocusStore, type FocusState } from "@/stores/focus";
import { focusOverlayRefs } from "@/components/ui/focusOverlayRefs";
import { wakeEngine } from "../engine/TickerBridge";

/** Where a revealed article's top lands, as a share of the viewport height. */
const REVEAL_AT = 0.18;
/** A programmatic reveal counts as finished within this many px of its goal, or after this long. */
const REVEAL_TOLERANCE_PX = 4;
const REVEAL_TIMEOUT_MS = 3000;
/** Leader line: horizontal run out of the plate before it turns towards the object, and its clearance. */
const LEADER_RUN_PX = 28;
const LEADER_GAP_PX = 10;
const BRACKET_ARM_PX = 12;
const OVERLAY_MARGIN_PX = 72;

const sheetQuery = typeof window === "undefined" ? null : window.matchMedia(SHEET.query);
/** Portrait sheet layout in effect (and the 3D view on, or there would be no focus mode). */
const isSheet = () => Boolean(sheetQuery?.matches);

/** Marks the focused record for the portrait sheet styles in globals.css; clears every mark when `id` is null. */
function markFocused(articleId: string | null) {
  const root = document.documentElement;
  for (const el of document.querySelectorAll("[data-focused]")) delete (el as HTMLElement).dataset.focused;
  if (!articleId) {
    delete root.dataset.focus;
    return;
  }
  const article = document.getElementById(articleId);
  if (article) article.dataset.focused = "";
  root.dataset.focus = "on";
}

/**
 * Focus mode (docs/BLUEPRINT.md §G.2, §G.4). Turns the focus store into camera moves: it tweens
 * `cameraRig.focus.blend` (1.2 s in, 0.8 s back, or a cut under reduced motion) and CameraRig blends the rail pose
 * with the object's focus pose. Released by Esc, by scrolling more than 15 % of the viewport away from where focus
 * began, or by a click on empty space (the Canvas's `onPointerMissed`). Picks and the focus bar also scroll the
 * record's article into view. Each drawn frame it positions the DOM leader line, brackets and hover label.
 *
 * Portrait (§L.4): the record's article becomes the bottom sheet. It is brought to the sheet line whatever started
 * focus, the rest of the plate fades out (globals.css), and the visitor may scroll down through the whole article
 * before focus lets go.
 */
export function FocusController() {
  useEffect(() => {
    let tween: gsap.core.Tween | null = null;
    let anchor = window.scrollY;
    let revealUntil = 0;
    /** Extra downward scroll allowed before release: the part of a sheet article below the screen's bottom edge. */
    let readRoom = 0;

    const blendTo = (value: number, seconds: number, ease: string, onComplete?: () => void) => {
      tween?.kill();
      if (document.documentElement.dataset.motion === "reduce") {
        cameraRig.focus.blend = value;
        onComplete?.();
        wakeEngine();
        return;
      }
      tween = gsap.to(cameraRig.focus, { blend: value, duration: seconds, ease, onUpdate: wakeEngine, onComplete });
    };

    const reveal = (target: FocusTarget, sheet: boolean) => {
      const article = document.getElementById(target.articleId);
      if (!article) return;
      const rect = article.getBoundingClientRect();
      const line = window.innerHeight * (sheet ? SHEET.topShare : REVEAL_AT);
      const top = Math.max(0, rect.top + window.scrollY - line);
      readRoom = sheet ? Math.max(0, rect.height - window.innerHeight * (1 - SHEET.topShare)) : 0;
      anchor = top;
      // Already comfortably on screen (on the sheet line, in portrait): no scroll.
      const placed = sheet ? Math.abs(rect.top - line) <= REVEAL_TOLERANCE_PX : rect.top >= 0 && rect.top < window.innerHeight * 0.5;
      if (placed) {
        anchor = window.scrollY;
        return;
      }
      revealUntil = performance.now() + REVEAL_TIMEOUT_MS;
      scrollToOffset(top);
    };

    let previous: string | null = null;
    const onChange = (s: FocusState) => {
      if (s.focusedId === previous) return;
      previous = s.focusedId;
      const target = s.focusedId ? focusTargetById.get(s.focusedId) : undefined;
      if (target) {
        cameraRig.focus.targetId = target.id;
        anchor = window.scrollY;
        readRoom = 0;
        markFocused(target.articleId);
        const sheet = isSheet();
        if (sheet || s.origin !== "dom") reveal(target, sheet);
        blendTo(1, motion.focus.ms / 1000, motion.focus.ease);
      } else {
        markFocused(null);
        blendTo(0, motion.release.ms / 1000, motion.release.ease, () => {
          cameraRig.focus.targetId = null;
        });
      }
    };

    const onScroll = () => {
      if (!useFocusStore.getState().focusedId) return;
      if (revealUntil > 0) {
        if (Math.abs(window.scrollY - anchor) <= REVEAL_TOLERANCE_PX || performance.now() > revealUntil) {
          revealUntil = 0;
          anchor = window.scrollY;
        }
        return;
      }
      const moved = window.scrollY - anchor;
      const limit = window.innerHeight * FOCUS.releaseScroll;
      if (moved < -limit || moved > limit + readRoom) releaseFocus();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && useFocusStore.getState().focusedId) releaseFocus();
    };

    onChange(useFocusStore.getState());
    const unsubscribe = useFocusStore.subscribe(onChange);
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("keydown", onKey);
    return () => {
      unsubscribe();
      tween?.kill();
      markFocused(null);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("keydown", onKey);
      cameraRig.focus.blend = 0;
      cameraRig.focus.targetId = null;
    };
  }, []);

  // Priority 0: after CameraRig (−1). A positive priority would tell R3F that this component renders the frame.
  useFrame(({ camera, size }) => {
    if (!(camera instanceof PerspectiveCamera)) return;
    // The renderer refreshes these only when it draws, after this callback; project against this frame's pose.
    camera.updateMatrixWorld();
    drawOverlay(camera, size.width, size.height);
  });

  return null;
}

const projected = new Vector3();
const toObject = new Vector3();

interface ScreenCircle {
  x: number;
  y: number;
  r: number;
}

/** Screen position (CSS px) and apparent radius of a sphere, or null when it is behind the camera. */
function project(camera: PerspectiveCamera, target: FocusTarget, width: number, height: number): ScreenCircle | null {
  projected.set(target.position[0], target.position[1], target.position[2]);
  toObject.copy(projected).sub(camera.position);
  const distance = toObject.length();
  projected.project(camera);
  if (projected.z > 1 || distance <= target.bodyRadius) return null;
  const pxPerUnit = height / 2 / (distance * Math.tan(MathUtils.degToRad(camera.fov) / 2));
  return { x: ((projected.x + 1) / 2) * width, y: ((1 - projected.y) / 2) * height, r: target.bodyRadius * pxPerUnit };
}

function hide(el: Element | null) {
  if (el && el.getAttribute("visibility") !== "hidden") el.setAttribute("visibility", "hidden");
}

function show(el: Element | null) {
  if (el && el.getAttribute("visibility") !== "visible") el.setAttribute("visibility", "visible");
}

const onScreen = (c: ScreenCircle, width: number, height: number) =>
  c.x > -c.r && c.x < width + c.r && c.y > -c.r && c.y < height + c.r;

/**
 * Leader line from the record's article to the focused object, corner brackets around it (§K.6), and the hover
 * label beside a hovered object. Reads layout once, then writes attributes: no layout thrash, no React state.
 */
function drawOverlay(camera: PerspectiveCamera, width: number, height: number) {
  const { focusedId, hoveredId } = useFocusStore.getState();
  const { leader, brackets, label } = focusOverlayRefs;

  const focused = focusedId ? focusTargetById.get(focusedId) : undefined;
  const circle = focused && cameraRig.focus.blend > 0.6 ? project(camera, focused, width, height) : null;
  if (!focused || !circle || !onScreen(circle, width, height)) {
    hide(leader);
    hide(brackets);
  } else {
    const r = Math.max(circle.r * 1.12, 18);
    const a = BRACKET_ARM_PX;
    const [l, t, rr, b] = [circle.x - r, circle.y - r, circle.x + r, circle.y + r];
    brackets?.setAttribute(
      "d",
      `M${l},${t + a}V${t}H${l + a}M${rr - a},${t}H${rr}V${t + a}M${rr},${b - a}V${b}H${rr - a}M${l + a},${b}H${l}V${b - a}`,
    );
    show(brackets);

    const sheet = isSheet();
    const article = sheet || width >= breakpoints.lg ? document.getElementById(focused.articleId) : null;
    const rect = article?.getBoundingClientRect();
    if (leader && rect && sheet && rect.top > b + LEADER_GAP_PX + LEADER_RUN_PX && rect.top < height - OVERLAY_MARGIN_PX) {
      // Portrait: up from the sheet's top edge, then across to the object above it.
      const sx = MathUtils.clamp(circle.x, rect.left + LEADER_RUN_PX, rect.right - LEADER_RUN_PX);
      const sy = rect.top - LEADER_GAP_PX;
      leader.setAttribute("points", `${sx},${sy} ${sx},${sy - LEADER_RUN_PX} ${circle.x},${b + LEADER_GAP_PX}`);
      show(leader);
    } else if (leader && rect && !sheet && rect.bottom > OVERLAY_MARGIN_PX && rect.top < height - OVERLAY_MARGIN_PX && rect.right < l) {
      const sx = rect.right + LEADER_GAP_PX;
      const sy = MathUtils.clamp(rect.top + 14, OVERLAY_MARGIN_PX, height - OVERLAY_MARGIN_PX);
      const ex = l - LEADER_GAP_PX;
      const ey = MathUtils.clamp(circle.y, t, b);
      leader.setAttribute("points", `${sx},${sy} ${sx + LEADER_RUN_PX},${sy} ${ex},${ey}`);
      show(leader);
    } else {
      hide(leader);
    }
  }

  const hovered = hoveredId && hoveredId !== focusedId ? focusTargetById.get(hoveredId) : undefined;
  const hoverCircle = hovered ? project(camera, hovered, width, height) : null;
  if (label) {
    if (hoverCircle && onScreen(hoverCircle, width, height)) {
      label.style.transform = `translate(${Math.round(hoverCircle.x + hoverCircle.r + 12)}px, ${Math.round(hoverCircle.y - 12)}px)`;
      label.style.visibility = "visible";
    } else {
      label.style.visibility = "hidden";
    }
  }
}
