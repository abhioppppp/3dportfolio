/**
 * The single source of camera state (docs/BLUEPRINT.md §G.1): a plain mutable object, never React state.
 * Writers: the journey ScrollTrigger (progress, ending), the intro tween (introBlend), the pointer handler (pointer), the
 * focus controller (focus).
 * One reader moves the camera: `CameraRig` inside `useFrame`.
 */
export interface CameraRigState {
  /** Position along the camera path in keyframe units: 0 = first keyframe, 1 = second, … */
  progress: number;
  /** Opening push-in: 0 = intro pose, 1 = rail pose. */
  introBlend: number;
  /** Route-reveal ending (Phase 9), from scroll: 0 = rail pose, 1 = the overview; the route lights up with it. */
  ending: number;
  /** Pointer in [-1, 1], +y up. Fine pointers only. */
  pointer: { x: number; y: number };
  /** Reduced motion: snap to keyframes instead of damping (§M.5). */
  snap: boolean;
  /** Set by CameraRig each frame; the render gate stays awake while false. */
  settled: boolean;
  /** Focus mode (§G.2): the selected object and how far the camera has blended from the rail to its focus pose. */
  focus: { targetId: string | null; blend: number };
}

export const cameraRig: CameraRigState = {
  progress: 0,
  introBlend: 1,
  ending: 0,
  pointer: { x: 0, y: 0 },
  snap: false,
  settled: false,
  focus: { targetId: null, blend: 0 },
};
