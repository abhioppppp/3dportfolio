import { CatmullRomCurve3, MathUtils, Vector3 } from "three";
import { CAMERA } from "@/config/world";
import type { CameraPose, CameraStop, Scene } from "@/types/content";

/**
 * Camera path through scene keyframes (docs/BLUEPRINT.md §G.2, §L.4). Pure apart from three's maths classes;
 * built once, then sampled every frame into caller-owned vectors (no allocation).
 */
interface OrientationPath {
  position: CatmullRomCurve3;
  target: CatmullRomCurve3;
  hFov: number[];
}

export interface CameraPath {
  keyframes: number;
  landscape: OrientationPath;
  portrait: OrientationPath;
  intro?: CameraPose;
  /** The last scene's ending overview (Phase 9). */
  outro?: CameraStop;
}

export interface PoseSample {
  position: Vector3;
  target: Vector3;
  hFov: number;
}

const toVec = (v: readonly [number, number, number]) => new Vector3(v[0], v[1], v[2]);

function orientationPath(poses: CameraPose[]): OrientationPath {
  // A one-point curve cannot be sampled; repeat the point so a single keyframe is a fixed pose.
  const list = poses.length === 1 ? [poses[0]!, poses[0]!] : poses;
  return {
    position: new CatmullRomCurve3(list.map((p) => toVec(p.position)), false, "centripetal"),
    target: new CatmullRomCurve3(list.map((p) => toVec(p.target)), false, "centripetal"),
    hFov: list.map((p) => p.hFov),
  };
}

/**
 * Scenes with camera keyframes, in journey order, become the path: each scene's main pose, then its waypoints.
 * Throws if there are none.
 */
export function buildCameraPath(scenes: readonly Scene[]): CameraPath {
  const onPath = [...scenes].filter((s) => s.camera).sort((a, b) => a.order - b.order);
  if (onPath.length === 0) throw new Error("No scene has camera keyframes");
  const stops: CameraStop[] = onPath.flatMap((s) => [s.camera!, ...(s.camera!.waypoints ?? [])]);
  return {
    keyframes: stops.length,
    landscape: orientationPath(stops.map((c) => c.landscape)),
    portrait: orientationPath(stops.map((c) => c.portrait)),
    intro: onPath[0]!.camera!.introFrom,
    outro: onPath[onPath.length - 1]!.camera!.outro,
  };
}

/** 0 = landscape keyframes, 1 = portrait, smooth in between so rotating a tablet does not snap. */
export function portraitWeight(aspect: number): number {
  return 1 - MathUtils.smoothstep(aspect, CAMERA.portraitAspect, CAMERA.landscapeAspect);
}

/** Keeps the horizontal FOV across aspects, clamped (§L.4). Degrees in, degrees out. */
export function verticalFov(hFovDeg: number, aspect: number): number {
  const v = 2 * Math.atan(Math.tan(MathUtils.degToRad(hFovDeg) / 2) / aspect);
  return MathUtils.clamp(MathUtils.radToDeg(v), CAMERA.minVFov, CAMERA.maxVFov);
}

const scratch = new Vector3();
const single: PoseSample = { position: new Vector3(), target: new Vector3(), hFov: 0 };

/** One orientation's pose at curve parameter `u` (keyframe progress `p`), written into `out`. */
function sampleOrientation(path: OrientationPath, u: number, p: number, out: PoseSample): void {
  path.position.getPoint(u, out.position);
  path.target.getPoint(u, out.target);
  const i = Math.min(Math.floor(p), path.hFov.length - 2);
  out.hFov = MathUtils.lerp(path.hFov[i]!, path.hFov[i + 1]!, p - i);
}

function addWeighted(path: OrientationPath, u: number, p: number, weight: number, out: PoseSample): void {
  if (weight <= 0) return;
  sampleOrientation(path, u, p, single);
  out.position.addScaledVector(single.position, weight);
  out.target.addScaledVector(single.target, weight);
  out.hFov += single.hFov * weight;
}

/**
 * Pose at `progress` (keyframe units) for a viewport aspect, written into `out`: a weighted sum of the
 * landscape and portrait poses. `getPoint` (not `getPointAt`) is used so keyframe k sits exactly at progress k.
 */
export function samplePose(path: CameraPath, progress: number, aspect: number, out: PoseSample): PoseSample {
  const segments = Math.max(1, path.keyframes - 1);
  const p = MathUtils.clamp(progress, 0, segments);
  const u = p / segments;
  const w = portraitWeight(aspect);
  out.position.set(0, 0, 0);
  out.target.set(0, 0, 0);
  out.hFov = 0;
  addWeighted(path.landscape, u, p, 1 - w, out);
  addWeighted(path.portrait, u, p, w, out);
  return out;
}

/** A single stop's pose for a viewport aspect (landscape and portrait weighted as on the path), written into `out`. */
export function sampleStop(stop: CameraStop, aspect: number, out: PoseSample): PoseSample {
  const w = portraitWeight(aspect);
  const l = stop.landscape;
  const p = stop.portrait;
  out.position.set(...l.position).multiplyScalar(1 - w).add(scratch.set(...p.position).multiplyScalar(w));
  out.target.set(...l.target).multiplyScalar(1 - w).add(scratch.set(...p.target).multiplyScalar(w));
  out.hFov = MathUtils.lerp(l.hFov, p.hFov, w);
  return out;
}

/** Blends `out` towards a fixed pose: t = 0 gives `pose`, t = 1 keeps `out`. */
export function blendFromPose(out: PoseSample, pose: CameraPose, t: number): PoseSample {
  scratch.set(pose.position[0], pose.position[1], pose.position[2]);
  out.position.lerpVectors(scratch, out.position, t);
  scratch.set(pose.target[0], pose.target[1], pose.target[2]);
  out.target.lerpVectors(scratch, out.target, t);
  out.hFov = MathUtils.lerp(pose.hFov, out.hFov, t);
  return out;
}
