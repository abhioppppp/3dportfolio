"use client";

import { lazy, Suspense, useCallback, useEffect, useRef } from "react";
import { Canvas, type RootState } from "@react-three/fiber";
import { features } from "@/config/features";
import { colors } from "@/config/tokens";
import { QUALITY_TIERS, type RenderTier } from "@/config/quality";
import { CAMERA, ENGINE, STARFIELD } from "@/config/world";
import { debugParam, isDebug } from "@/lib/debug";
import { useEnvStore } from "@/stores/env";
import { useSettingsStore } from "@/stores/settings";
import { releaseFocus } from "@/stores/focus";
import { CameraRig } from "./camera/CameraRig";
import { FocusController } from "./camera/FocusController";
import { IntroController } from "./camera/IntroController";
import { QualityMonitor } from "./engine/QualityMonitor";
import { RendererStats } from "./engine/RendererStats";
import { TickerBridge } from "./engine/TickerBridge";
import { renderGate } from "./engine/renderGate";
import { JourneyRoute } from "./environment/JourneyRoute";
import { Starfield } from "./environment/Starfield";
import { isUiTarget } from "./objects/common";
import { setActiveMarker } from "./objects/markers";
import { FrameUniforms, Regions } from "./regions/Regions";

/** High tier only (§F.6): its own chunk, so other tiers never download `postprocessing`. */
const PostEffects = lazy(() => import("./engine/PostEffects"));

function handleContextLoss(event: Event) {
  // Unmounting (Settings "Off", a quality change) forces a context loss on purpose: that is not a failure.
  const { engine } = useEnvStore.getState();
  if (engine !== "loading" && engine !== "ready") return;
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

/** §G.4: a click on empty space (not on a DOM control or plate, and on no object) releases focus and any marker. */
function onPointerMissed(event: MouseEvent) {
  if (isUiTarget(event.target)) return;
  releaseFocus();
  setActiveMarker(null);
}

/**
 * The `<Canvas>` root (docs/BLUEPRINT.md §D.3). Loaded only through CanvasHost (`next/dynamic`, `ssr: false`).
 * `frameloop="never"`: GSAP's ticker steps it via TickerBridge, so there is exactly one requestAnimationFrame.
 * Pointer events come from the whole document (§F.4, R-11): the canvas sits behind the page with no pointer events
 * of its own, so R3F listens on `<body>` and uses client coordinates, which match the fixed, full-viewport canvas.
 */
export default function Experience() {
  // "static" unmounts this component; until then keep rendering at Low.
  const tier = useEnvStore((s): RenderTier => (s.tier === "static" ? "low" : s.tier));
  const dpr = useEnvStore((s) => s.dpr);
  const reducedMotion = useEnvStore((s) => s.reducedMotion);
  const finePointer = useEnvStore((s) => s.finePointer);
  // §L.3: Auto never overrides a manual choice, so measurement only adapts in Auto.
  const autoQuality = useSettingsStore((s) => s.quality === "auto");
  const settings = QUALITY_TIERS[tier];
  // `?debug=1&post=0` turns the effects off for side-by-side review.
  const postEffects = features.postProcessing && settings.postProcessing && debugParam("post") !== "0";
  // Fixed when the context is created, so it follows the tier the engine started with. With post-processing the
  // composer multisamples its own buffers, and an antialiased canvas would only cost memory.
  const antialias = settings.antialias && !postEffects;

  useEffect(() => {
    renderGate.idleSleepMs = reducedMotion ? 0 : settings.idleSleepMs;
  }, [reducedMotion, settings.idleSleepMs]);

  const canvasEl = useRef<HTMLCanvasElement | null>(null);
  const onCreated = useCallback(({ gl }: RootState) => {
    canvasEl.current = gl.domElement;
    gl.domElement.addEventListener("webglcontextlost", handleContextLoss);
  }, []);
  // Detach before R3F disposes the renderer, so its deliberate context loss is not reported as a crash.
  useEffect(
    () => () => {
      canvasEl.current?.removeEventListener("webglcontextlost", handleContextLoss);
    },
    [],
  );

  return (
    <Canvas
      frameloop="never"
      dpr={[settings.dpr[0], dpr]}
      gl={{ antialias, alpha: false, stencil: false, powerPreference: "high-performance" }}
      camera={{ near: CAMERA.near, far: CAMERA.far, fov: 50, position: [0, 0, 0] }}
      onCreated={onCreated}
      eventSource={document.body}
      eventPrefix="client"
      onPointerMissed={onPointerMissed}
      aria-hidden="true"
    >
      <color attach="background" args={[colors.void]} />
      <TickerBridge />
      <CameraRig parallax={finePointer && settings.pointerParallax && !reducedMotion} />
      <IntroController enabled={!reducedMotion} />
      <FrameUniforms twinkle={!reducedMotion} />
      <Starfield count={settings.starfieldPoints} twinkle={reducedMotion ? 0 : STARFIELD.twinkle} />
      <Regions tier={tier} />
      <JourneyRoute />
      <FocusController />
      {postEffects && (
        <Suspense fallback={null}>
          <PostEffects />
        </Suspense>
      )}
      <QualityMonitor tier={tier} enabled={autoQuality && !reducedMotion} />
      {isDebug() && <RendererStats />}
    </Canvas>
  );
}
