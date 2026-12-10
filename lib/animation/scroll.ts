import type Lenis from "lenis";
import { headingId } from "@/lib/content/ids";
import type { SceneId } from "@/types/content";

/** Longest smooth jump on desktop (§G.6). */
const MAX_JUMP_SECONDS = 2.5;
/** Jump duration grows with distance: one viewport ≈ 0.9 s. */
const SECONDS_PER_VIEWPORT = 0.9;

let lenis: Lenis | null = null;

/** SmoothScroll registers its Lenis instance here; a type-only import keeps Lenis out of callers' chunks. */
export function registerLenis(instance: Lenis | null): void {
  lenis = instance;
}

export function isReducedMotion(): boolean {
  return document.documentElement.dataset.motion === "reduce";
}

/**
 * Scrolls to a document offset: Lenis on fine pointers, native smooth scroll elsewhere, instant under reduced motion
 * or with `immediate` (restoring a place, not travelling).
 */
export function scrollToOffset(top: number, { immediate = false }: { immediate?: boolean } = {}): void {
  if (immediate) {
    if (lenis) lenis.scrollTo(top, { immediate: true, force: true });
    else window.scrollTo({ top, behavior: "instant" });
    return;
  }
  const reduce = isReducedMotion();
  if (lenis && !reduce) {
    const distance = Math.abs(top - window.scrollY) / window.innerHeight;
    lenis.scrollTo(top, { duration: Math.min(MAX_JUMP_SECONDS, Math.max(0.6, distance * SECONDS_PER_VIEWPORT)) });
  } else {
    window.scrollTo({ top, behavior: reduce ? "instant" : "smooth" });
  }
}

/**
 * Jumps to a scene section (§G.6): Lenis on fine pointers, native smooth scroll elsewhere, instant under reduced
 * motion. Keyboard focus moves to the section heading at once (without scrolling), so screen readers and Tab
 * continue from there. The URL hash is updated so the place can be shared.
 */
export function scrollToScene(id: SceneId): void {
  const section = document.getElementById(id);
  if (!section) return;
  scrollToOffset(section.getBoundingClientRect().top + window.scrollY);
  document.getElementById(headingId(id))?.focus({ preventScroll: true });
  if (window.location.hash !== `#${id}`) history.pushState(null, "", `#${id}`);
}
