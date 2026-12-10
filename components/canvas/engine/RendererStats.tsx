"use client";

import { useEffect } from "react";
import { useThree } from "@react-three/fiber";
import type { Scene } from "three";
import { ENGINE } from "@/config/world";
import { cameraRig } from "@/lib/animation/cameraRig";
import { useEnvStore } from "@/stores/env";
import { regionFades } from "../regions/regionState";
import { engineFrames } from "./TickerBridge";

export interface EngineSnapshot {
  calls: number;
  triangles: number;
  points: number;
  programs: number;
  geometries: number;
  textures: number;
  framesRendered: number;
  ticks: number;
  dpr: number;
  tier: string;
  /** Canvas drawing-buffer size in device pixels. */
  buffer: [width: number, height: number];
  progress: number;
  introBlend: number;
  ending: number;
  settled: boolean;
  camera: [x: number, y: number, z: number];
  /** Mounted regions and their `uFade` (0 while compiling, 1 once faded in). */
  regions: Record<string, number>;
  /** Focus mode: the framed object (or null) and the camera's blend from the route (0) to it (1). */
  focus: { id: string | null; blend: number };
}

declare global {
  interface Window {
    /** Debug handle (development, or `?debug=1`): read by Playwright and handy in the console. */
    __portfolioEngine?: { snapshot: () => EngineSnapshot; scene: Scene };
  }
}

/**
 * Logs `renderer.info` and frame counts (docs/BLUEPRINT.md §N.2). `info.autoReset` is on and there is one render
 * per frame, so `info.render` always describes the last frame drawn. Mounted only when `isDebug()`.
 */
export function RendererStats() {
  const gl = useThree((s) => s.gl);
  const camera = useThree((s) => s.camera);
  const scene = useThree((s) => s.scene);

  useEffect(() => {
    const snapshot = (): EngineSnapshot => {
      const { render, memory, programs } = gl.info;
      const { tier, dpr } = useEnvStore.getState();
      return {
        calls: render.calls,
        triangles: render.triangles,
        points: render.points,
        programs: programs?.length ?? 0,
        geometries: memory.geometries,
        textures: memory.textures,
        framesRendered: engineFrames.rendered,
        ticks: engineFrames.ticks,
        dpr,
        tier,
        buffer: [gl.domElement.width, gl.domElement.height],
        progress: cameraRig.progress,
        introBlend: cameraRig.introBlend,
        ending: cameraRig.ending,
        settled: cameraRig.settled,
        camera: [camera.position.x, camera.position.y, camera.position.z],
        regions: Object.fromEntries([...regionFades].map(([id, u]) => [id, u.value])),
        focus: { id: cameraRig.focus.targetId, blend: cameraRig.focus.blend },
      };
    };
    window.__portfolioEngine = { snapshot, scene };

    let lastFrames = engineFrames.rendered;
    let lastAt = performance.now();
    const id = window.setInterval(() => {
      const s = snapshot();
      const now = performance.now();
      const fps = ((s.framesRendered - lastFrames) * 1000) / (now - lastAt);
      lastFrames = s.framesRendered;
      lastAt = now;
      console.info(
        `[engine] ${fps.toFixed(1)} fps drawn · ${s.calls} calls · ${s.points} points · ${s.triangles} tris · ` +
          `${s.programs} programs · ${s.geometries} geometries · ${s.textures} textures · tier ${s.tier} · dpr ${s.dpr} · ` +
          `${s.buffer[0]}×${s.buffer[1]}`,
      );
    }, ENGINE.statsIntervalMs);

    return () => {
      window.clearInterval(id);
      delete window.__portfolioEngine;
    };
  }, [gl, camera, scene]);

  return null;
}
