"use client";

import { useCallback, useEffect } from "react";
import { Canvas, type RootState } from "@react-three/fiber";
import { colors } from "@/config/tokens";
import { QUALITY_TIERS, type RenderTier } from "@/config/quality";
import { CAMERA, ENGINE, STARFIELD } from "@/config/world";
import { isDebug } from "@/lib/debug";
import { useEnvStore } from "@/stores/env";
import { CameraRig } from "./camera/CameraRig";
import { IntroController } from "./camera/IntroController";
import { QualityMonitor } from "./engine/QualityMonitor";
import { RendererStats } from "./engine/RendererStats";
import { TickerBridge } from "./engine/TickerBridge";
import { renderGate } from "./engine/renderGate";
import { Starfield } from "./environment/Starfield";

function handleContextLoss(event: Event) {
  // Keep the context restorable, stop drawing, and let CanvasHost offer "Restore 3D" (§F.5).
  event.preventDefault();
  renderGate.block("context-lost");
  const losses = useEnvStore.getState().contextLosses + 1;
  const final = losses >= ENGINE.maxContextLosses;
  useEnvStore.setState({
    contextLosses: losses,
    engine: final ? "static" : "lost",
    engineNote: final
      ? "The 3D view stopped twice, so it stays off for this visit."
      : "The 3D view was interrupted by the graphics driver.",
  });
}

/**
 * The `<Canvas>` root (docs/BLUEPRINT.md §D.3). Loaded only through CanvasHost (`next/dynamic`, `ssr: false`).
 * `frameloop="never"`: GSAP's ticker steps it via TickerBridge, so there is exactly one requestAnimationFrame.
 */
export default function Experience() {
  // "static" unmounts this component; until then keep rendering at Low.
  const tier = useEnvStore((s): RenderTier => (s.tier === "static" ? "low" : s.tier));
  const dpr = useEnvStore((s) => s.dpr);
  const reducedMotion = useEnvStore((s) => s.reducedMotion);
  const finePointer = useEnvStore((s) => s.finePointer);
  // Antialias is fixed when the context is created; it follows the tier the engine started with.
  const settings = QUALITY_TIERS[tier];

  useEffect(() => {
    renderGate.idleSleepMs = reducedMotion ? 0 : settings.idleSleepMs;
  }, [reducedMotion, settings.idleSleepMs]);

  const onCreated = useCallback(({ gl }: RootState) => {
    gl.domElement.addEventListener("webglcontextlost", handleContextLoss);
  }, []);

  return (
    <Canvas
      frameloop="never"
      dpr={[settings.dpr[0], dpr]}
      gl={{ antialias: settings.antialias, alpha: false, stencil: false, powerPreference: "high-performance" }}
      camera={{ near: CAMERA.near, far: CAMERA.far, fov: 50, position: [0, 0, 0] }}
      onCreated={onCreated}
      aria-hidden="true"
    >
      <color attach="background" args={[colors.void]} />
      <TickerBridge />
      <CameraRig parallax={finePointer && settings.pointerParallax && !reducedMotion} />
      <IntroController enabled={!reducedMotion} />
      <Starfield count={settings.starfieldPoints} twinkle={reducedMotion ? 0 : STARFIELD.twinkle} />
      <QualityMonitor tier={tier} enabled={!reducedMotion} />
      {isDebug() && <RendererStats />}
    </Canvas>
  );
}
