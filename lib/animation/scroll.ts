import type Lenis from "lenis";
import { headingId } from "@/lib/content/ids";
import type { SceneId } from "@/types/content";

/** Longest smooth jump on desktop (§G.6). */
const MAX_JUMP_SECONDS = 2.5;
/** Jump duration grows with distance: one viewport ≈ 0.9 s. */
const SECONDS_PER_VIEWPORT = 0.9;

/** How long after a jump starts it may still be resumed: the longest jump plus a margin. */
const JUMP_RESUME_MS = (MAX_JUMP_SECONDS + 1) * 1000;
/** Close enough to the target to count as arrived, in CSS pixels. */
const ARRIVED_PX = 2;
/** Any of these from the visitor ends a pending jump, so a resume never fights their own scrolling. */
const USER_SCROLL_EVENTS = ["wheel", "touchstart", "keydown", "pointerdown"] as const;

let lenis: Lenis | null = null;

/**
 * The scene jump in flight. A ScrollTrigger refresh scrolls to the top and back to measure, which cancels a native
 * smooth scroll halfway (the visitor was left mid-route when they clicked before Lenis had loaded, on a slow device),
 * and a refresh can also move the target. `resumePendingJump` runs after every refresh and when Lenis starts.
 */
let pendingJump: { id: SceneId; until: number } | null = null;
let listeningForUser = false;

function cancelPendingJump(): void {
  pendingJump = null;
}

/** SmoothScroll registers its Lenis instance here; a type-only import keeps Lenis out of callers' chunks. */
export function registerLenis(instance: Lenis | null): void {
  lenis = instance;
  if (instance) resumePendingJump();
}

function sceneOffset(section: HTMLElement): number {
  return section.getBoundingClientRect().top + window.scrollY;
}

/** Continues an interrupted scene jump to the section's current offset; ends it once arrived or stale. */
export function resumePendingJump(): void {
  if (!pendingJump) return;
  const section = performance.now() <= pendingJump.until ? document.getElementById(pendingJump.id) : null;
  if (!section) {
    pendingJump = null;
    return;
  }
  const top = sceneOffset(section);
  if (Math.abs(top - window.scrollY) <= ARRIVED_PX) pendingJump = null;
  else scrollToOffset(top);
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
  if (!listeningForUser) {
    listeningForUser = true;
    for (const type of USER_SCROLL_EVENTS) window.addEventListener(type, cancelPendingJump, { capture: true, passive: true });
  }
  pendingJump = { id, until: performance.now() + JUMP_RESUME_MS };
  scrollToOffset(sceneOffset(section));
  document.getElementById(headingId(id))?.focus({ preventScroll: true });
  if (window.location.hash !== `#${id}`) history.pushState(null, "", `#${id}`);
}
