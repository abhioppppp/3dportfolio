import { MathUtils, Vector3 } from "three";
import { FOCUS } from "@/config/world";
import type { FocusTarget } from "@/lib/world/layout";
import { portraitWeight, verticalFov, type PoseSample } from "./path";

const UP = new Vector3(0, 1, 0);
const forward = new Vector3();
const right = new Vector3();
const up = new Vector3();
const center = new Vector3();

/**
 * Focus pose for an object (docs/BLUEPRINT.md §G.2): distance = radius ÷ sin(fov ÷ 2) × margin along the object's
 * approach direction, with the narrower of the two FOVs so the object fits either way round. In landscape the object
 * sits right of centre, clear of the plate (§K.4); in portrait it sits in the upper part of the screen (§L.4).
 * Writes into `out`; allocates nothing.
 */
export function focusPose(
  target: Pick<FocusTarget, "position" | "radius" | "approach">,
  aspect: number,
  out: PoseSample,
): PoseSample {
  const vFov = MathUtils.degToRad(verticalFov(FOCUS.hFov, aspect));
  // The vertical FOV is clamped on tall screens, so derive the horizontal FOV the camera will really have.
  const hFov = 2 * Math.atan(Math.tan(vFov / 2) * aspect);
  const distance = (target.radius / Math.sin(Math.min(hFov, vFov) / 2)) * FOCUS.margin;

  center.set(target.position[0], target.position[1], target.position[2]);
  out.position.set(target.approach[0], target.approach[1], target.approach[2]).multiplyScalar(distance).add(center);

  forward.copy(center).sub(out.position).normalize();
  right.crossVectors(forward, UP).normalize();
  up.crossVectors(right, forward);
  const w = portraitWeight(aspect);
  const halfWidth = distance * Math.tan(hFov / 2);
  const halfHeight = distance * Math.tan(vFov / 2);
  // Looking left of (or below) the object moves it right of (or above) centre.
  out.target
    .copy(center)
    .addScaledVector(right, -FOCUS.lateralShift * halfWidth * (1 - w))
    .addScaledVector(up, -FOCUS.verticalShift * halfHeight * w);
  out.hFov = FOCUS.hFov;
  return out;
}
