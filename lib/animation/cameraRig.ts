/**
 * The single source of camera state (docs/BLUEPRINT.md §G.1): a plain mutable object, never React state.
 * Writers: the journey ScrollTrigger (progress), the intro tween (introBlend), the pointer handler (pointer).
 * One reader moves the camera: `CameraRig` inside `useFrame`.
 */
export interface CameraRigState {
  /** Position along the camera path in keyframe units: 0 = first keyframe, 1 = second, … */
  progress: number;
  /** Opening push-in: 0 = intro pose, 1 = rail pose. */
  introBlend: number;
  /** Pointer in [-1, 1], +y up. Fine pointers only. */
  pointer: { x: number; y: number };
  /** Reduced motion: snap to keyframes instead of damping (§M.5). */
  snap: boolean;
  /** Set by CameraRig each frame; the render gate stays awake while false. */
  settled: boolean;
}

export const cameraRig: CameraRigState = {
  progress: 0,
  introBlend: 1,
  pointer: { x: 0, y: 0 },
  snap: false,
  settled: false,
};
