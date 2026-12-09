/**
 * Decides, each ticker tick, whether the canvas draws (docs/BLUEPRINT.md §D.2, §L.7). Replaces
 * `frameloop="demand"`, whose `invalidate()` does nothing under `frameloop="never"`.
 *
 * It draws while the camera is moving, for `idleSleepMs` after any input, and for explicitly requested frames.
 * Otherwise it sleeps (the largest battery saver). Ambient motion such as twinkle does not keep it awake.
 * A block (context lost, static fallback) stops drawing outright. Time is in milliseconds on any monotonic clock.
 */
export type BlockReason = "context-lost" | "static";

export class RenderGate {
  idleSleepMs: number;
  private blocks = new Set<BlockReason>();
  private lastActivity = Number.NEGATIVE_INFINITY;
  private pendingFrames = 0;
  private awake = false;
  private listeners = new Set<() => void>();

  constructor(idleSleepMs: number) {
    this.idleSleepMs = idleSleepMs;
  }

  /** Input or any change worth showing: stay awake for `idleSleepMs` and draw at least one frame. */
  wake(now: number): void {
    this.lastActivity = now;
    this.requestFrame();
  }

  requestFrame(frames = 1): void {
    this.pendingFrames = Math.max(this.pendingFrames, frames);
  }

  block(reason: BlockReason): void {
    this.blocks.add(reason);
    this.setAwake(false);
  }

  unblock(reason: BlockReason): void {
    this.blocks.delete(reason);
  }

  isBlocked(): boolean {
    return this.blocks.size > 0;
  }

  /** Called once per tick. `cameraSettled` is false while the camera is still moving towards its goal. */
  shouldRender(now: number, cameraSettled: boolean): boolean {
    if (this.blocks.size > 0) return false;
    const continuous = !cameraSettled || now - this.lastActivity < this.idleSleepMs;
    this.setAwake(continuous);
    if (continuous) {
      this.pendingFrames = Math.max(0, this.pendingFrames - 1);
      return true;
    }
    if (this.pendingFrames > 0) {
      this.pendingFrames--;
      return true;
    }
    return false;
  }

  /** Continuous drawing (not single requested frames). Frame-rate measurement only makes sense while awake. */
  readonly isAwake = (): boolean => this.awake;

  /** For `useSyncExternalStore`; notifies on awake/asleep transitions only. */
  readonly subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  /** Back to the initial state (canvas remount). */
  reset(): void {
    this.blocks.clear();
    this.lastActivity = Number.NEGATIVE_INFINITY;
    this.pendingFrames = 0;
    this.setAwake(false);
  }

  private setAwake(value: boolean): void {
    if (this.awake === value) return;
    this.awake = value;
    for (const l of this.listeners) l();
  }
}

/** The page's one gate. `idleSleepMs` is set from the quality tier (0 under reduced motion). */
export const renderGate = new RenderGate(4000);
