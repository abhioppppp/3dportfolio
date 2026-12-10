import { create } from "zustand";

/**
 * The page's one AudioContext (docs/BLUEPRINT.md §I.1, §I.2). None exists until the visitor turns sound on or, on a
 * return visit with sound left on, until their first click or key press: `startAudio` must be called from inside that
 * gesture. It creates (or resumes) the context synchronously there, which every browser accepts, and only then loads
 * the engine, a separate chunk, so a visitor who never turns sound on downloads none of it.
 */
export type AudioStatus = "none" | "running" | "suspended";

export const useAudioRuntime = create<{ status: AudioStatus }>()(() => ({ status: "none" }));

let context: AudioContext | null = null;

export function audioSupported(): boolean {
  return typeof window !== "undefined" && typeof window.AudioContext === "function";
}

/** Call only from a user gesture (click, key press, tap). */
export function startAudio(): void {
  if (!audioSupported()) return;
  if (context) {
    if (context.state !== "running") void context.resume();
    return;
  }
  const ctx = new AudioContext({ latencyHint: "interactive" });
  context = ctx;
  // Older iOS unlocks output only when something starts inside the gesture: one silent sample does it.
  const silent = ctx.createBufferSource();
  silent.buffer = ctx.createBuffer(1, 1, ctx.sampleRate);
  silent.connect(ctx.destination);
  silent.start();
  void ctx.resume();

  const sync = () => useAudioRuntime.setState({ status: ctx.state === "running" ? "running" : "suspended" });
  ctx.addEventListener("statechange", sync);
  sync();
  void import("./engine").then((m) => m.createAudioEngine(ctx));
}
