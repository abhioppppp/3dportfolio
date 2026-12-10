"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { MathUtils, PerspectiveCamera, Vector3 } from "three";
import { CAMERA } from "@/config/world";
import { cameraRig } from "@/lib/animation/cameraRig";
import { keyframeScenes } from "@/lib/content/journey";
import { focusTargetById } from "@/lib/world/layout";
import { focusPose } from "./focus";
import { blendFromPose, buildCameraPath, samplePose, sampleStop, verticalFov, type PoseSample } from "./path";

const goal: PoseSample = { position: new Vector3(), target: new Vector3(), hFov: 60 };
const focusGoal: PoseSample = { position: new Vector3(), target: new Vector3(), hFov: 60 };
const endingGoal: PoseSample = { position: new Vector3(), target: new Vector3(), hFov: 60 };
const lookTarget = new Vector3();
const PARALLAX_MAX = MathUtils.degToRad(CAMERA.parallaxMaxDeg);
const FOV_EPSILON = 0.01;
const PARALLAX_EPSILON = 1e-4;
/** Negative: runs before other `useFrame` subscribers (camera-following objects) without taking over rendering. */
const CAMERA_FRAME_PRIORITY = -1;

function dampVector(current: Vector3, to: Vector3, lambda: number, dt: number): void {
  current.x = MathUtils.damp(current.x, to.x, lambda, dt);
  current.y = MathUtils.damp(current.y, to.y, lambda, dt);
  current.z = MathUtils.damp(current.z, to.z, lambda, dt);
}

/**
 * The only code that moves the camera (docs/BLUEPRINT.md §G.1–G.2). Each frame: rail pose from `cameraRig.progress`
 * → blended with the intro pose → blended with the ending overview → blended with the focused object's pose → pointer parallax (off while focused) →
 * damped by delta, so control can change hands without a jump.
 * Under reduced motion (`cameraRig.snap`) it cuts straight to the goal.
 */
export function CameraRig({ parallax }: { parallax: boolean }) {
  const path = useMemo(() => buildCameraPath(keyframeScenes), []);
  const state = useRef({ initialised: false, yaw: 0, pitch: 0 });

  useEffect(() => {
    if (!parallax) {
      cameraRig.pointer.x = 0;
      cameraRig.pointer.y = 0;
      return;
    }
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      cameraRig.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      cameraRig.pointer.y = 1 - (e.clientY / window.innerHeight) * 2;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [parallax]);

  useFrame(({ camera, size }, delta) => {
    if (!(camera instanceof PerspectiveCamera)) return;
    const rig = state.current;
    const aspect = size.width / Math.max(1, size.height);

    samplePose(path, cameraRig.progress, aspect, goal);
    if (path.intro && cameraRig.introBlend < 1) blendFromPose(goal, path.intro, cameraRig.introBlend);
    if (path.outro && cameraRig.ending > 0) {
      sampleStop(path.outro, aspect, endingGoal);
      goal.position.lerp(endingGoal.position, cameraRig.ending);
      goal.target.lerp(endingGoal.target, cameraRig.ending);
      goal.hFov = MathUtils.lerp(goal.hFov, endingGoal.hFov, cameraRig.ending);
    }
    const { targetId, blend } = cameraRig.focus;
    const focusTarget = targetId && blend > 0 ? focusTargetById.get(targetId) : undefined;
    if (focusTarget) {
      focusPose(focusTarget, aspect, focusGoal);
      goal.position.lerp(focusGoal.position, blend);
      goal.target.lerp(focusGoal.target, blend);
      goal.hFov = MathUtils.lerp(goal.hFov, focusGoal.hFov, blend);
    }
    const goalFov = verticalFov(goal.hFov, aspect);
    // §G.4: parallax is disabled while focused.
    const parallaxShare = focusTarget ? 1 - blend : 1;
    const goalYaw = -cameraRig.pointer.x * PARALLAX_MAX * parallaxShare;
    const goalPitch = cameraRig.pointer.y * PARALLAX_MAX * parallaxShare;

    if (!rig.initialised || cameraRig.snap) {
      rig.initialised = true;
      camera.position.copy(goal.position);
      lookTarget.copy(goal.target);
      camera.fov = goalFov;
      rig.yaw = goalYaw;
      rig.pitch = goalPitch;
    } else {
      dampVector(camera.position, goal.position, CAMERA.damping.position, delta);
      dampVector(lookTarget, goal.target, CAMERA.damping.target, delta);
      camera.fov = MathUtils.damp(camera.fov, goalFov, CAMERA.damping.fov, delta);
      rig.yaw = MathUtils.damp(rig.yaw, goalYaw, CAMERA.parallaxDamping, delta);
      rig.pitch = MathUtils.damp(rig.pitch, goalPitch, CAMERA.parallaxDamping, delta);
    }

    camera.lookAt(lookTarget);
    if (rig.yaw !== 0) camera.rotateY(rig.yaw);
    if (rig.pitch !== 0) camera.rotateX(rig.pitch);
    camera.updateProjectionMatrix();

    cameraRig.settled =
      cameraRig.introBlend >= 1 &&
      camera.position.distanceTo(goal.position) < CAMERA.settleDistance &&
      lookTarget.distanceTo(goal.target) < CAMERA.settleDistance &&
      Math.abs(camera.fov - goalFov) < FOV_EPSILON &&
      Math.abs(rig.yaw - goalYaw) < PARALLAX_EPSILON &&
      Math.abs(rig.pitch - goalPitch) < PARALLAX_EPSILON;
  }, CAMERA_FRAME_PRIORITY);

  return null;
}
