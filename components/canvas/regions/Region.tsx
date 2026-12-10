"use client";

import { createContext, useContext, useEffect, useMemo, useRef, type ReactNode } from "react";
import { useThree } from "@react-three/fiber";
import type { Group, IUniform } from "three";
import { motion } from "@/config/tokens";
import { REGIONS, type RegionId } from "@/config/world";
import { gsap } from "@/lib/animation/gsap";
import { useEnvStore } from "@/stores/env";
import { wakeEngine } from "../engine/TickerBridge";
import { regionFades } from "./regionState";

export interface RegionContextValue {
  id: RegionId;
  /** Shared `uFade` uniform object: every material in the region holds this same reference. */
  fade: IUniform<number>;
}

const RegionContext = createContext<RegionContextValue | null>(null);

export function useRegion(): RegionContextValue {
  const ctx = useContext(RegionContext);
  if (!ctx) throw new Error("useRegion must be used inside <Region>");
  return ctx;
}

/**
 * One scene region's life cycle (docs/BLUEPRINT.md §F.5): mounted hidden, its shader programs compiled with
 * `compileAsync` so first sight never stalls, then faded in through the shared `uFade` uniform. Unmounting
 * disposes the JSX-created geometries and materials (R3F).
 */
export function Region({ id, children }: { id: RegionId; children: ReactNode }) {
  const group = useRef<Group>(null);
  const fade = useMemo<IUniform<number>>(() => ({ value: 0 }), []);
  const gl = useThree((s) => s.gl);
  const camera = useThree((s) => s.camera);
  const scene = useThree((s) => s.scene);

  useEffect(() => {
    const g = group.current;
    if (!g) return;
    let cancelled = false;
    let tween: gsap.core.Tween | null = null;
    regionFades.set(id, fade);
    g.visible = false;
    gl.compileAsync(g, camera, scene)
      .catch(() => undefined)
      .then(() => {
        if (cancelled) return;
        g.visible = true;
        if (useEnvStore.getState().reducedMotion) {
          fade.value = 1;
          wakeEngine();
          return;
        }
        tween = gsap.to(fade, {
          value: 1,
          duration: REGIONS.fadeSeconds,
          ease: motion.regionFade.ease,
          onUpdate: wakeEngine,
        });
      });
    return () => {
      cancelled = true;
      tween?.kill();
      regionFades.delete(id);
    };
  }, [id, gl, camera, scene, fade]);

  const value = useMemo(() => ({ id, fade }), [id, fade]);
  return (
    <RegionContext.Provider value={value}>
      <group ref={group} name={`region-${id}`}>
        {children}
      </group>
    </RegionContext.Provider>
  );
}
