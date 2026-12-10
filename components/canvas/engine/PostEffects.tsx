"use client";

import { useEffect, useMemo } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { BloomEffect, EffectComposer, EffectPass, RenderPass, VignetteEffect } from "postprocessing";
import { HalfFloatType, LinearSRGBColorSpace, SRGBColorSpace, type WebGLRenderer, type WebGLRenderTarget } from "three";
import { POST_EFFECTS } from "@/config/world";

/** Positive: R3F stops its own render and this subscriber draws the frame instead. */
const COMPOSER_FRAME_PRIORITY = 1;

/**
 * Makes three render into the composer's buffer exactly as it renders to the screen, so High looks like the other
 * tiers plus glow, not like a different grade.
 *
 * In an ordinary render target three (a) turns tone mapping off for every material and (b) writes linear colour,
 * so additive points blend in linear light. The scene was tuned on screen, where only the lit materials apply ACES
 * and every fragment is sRGB-encoded before blending: dense galaxy arms and the nebula came out dimmer and greyer
 * through a standard composer. three 0.187 picks both behaviours from `isXRRenderTarget` and the target's colour
 * space (WebGLPrograms, WebGLRenderer, UniformsUtils, WebGLBackground): flagged and marked sRGB, the buffer gets
 * screen output, while a half-float texture keeps its RGBA16F storage, so glow above 1 survives for the bloom.
 * Re-check on a three upgrade (the version is pinned, CLAUDE.md).
 */
function renderLikeScreen(target: WebGLRenderTarget): void {
  target.texture.colorSpace = SRGBColorSpace;
  Object.assign(target, { isXRRenderTarget: true });
}

/**
 * While the composer runs: its last pass writes display-encoded values straight to the screen (no second encode), and
 * `renderer.info` is reset once per frame here rather than by each of its renders. Returns the undo.
 */
function takeOverRenderer(gl: WebGLRenderer): () => void {
  const outputColorSpace = gl.outputColorSpace;
  gl.outputColorSpace = LinearSRGBColorSpace;
  gl.info.autoReset = false;
  return () => {
    gl.outputColorSpace = outputColorSpace;
    gl.info.autoReset = true;
  };
}

/**
 * Bloom and Vignette for the High tier (docs/BLUEPRINT.md §F.6, T-09), loaded as its own chunk only there.
 * The scene renders into a half-float, multisampled buffer already display-encoded (see `renderLikeScreen`); one
 * effect pass blooms and vignettes it and writes it to the screen unchanged, so the renderer's output colour space
 * is linear (no second encode) while the composer runs. The bloom threshold is therefore in display brightness.
 *
 * The composer renders several times a frame, so `renderer.info` is reset here, once per frame, instead of by each
 * render: the debug stats and budget tests then count the whole frame, effects included.
 */
export default function PostEffects() {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera);
  const size = useThree((s) => s.size);
  const dpr = useThree((s) => s.viewport.dpr);

  const composer = useMemo(() => {
    const c = new EffectComposer(gl, { frameBufferType: HalfFloatType, multisampling: POST_EFFECTS.multisampling });
    renderLikeScreen(c.inputBuffer);
    renderLikeScreen(c.outputBuffer);
    c.addPass(new RenderPass(scene, camera));
    c.addPass(
      new EffectPass(
        camera,
        new BloomEffect({ mipmapBlur: true, ...POST_EFFECTS.bloom }),
        new VignetteEffect(POST_EFFECTS.vignette),
      ),
    );
    return c;
  }, [gl, scene, camera]);

  useEffect(() => takeOverRenderer(gl), [gl]);
  useEffect(() => () => composer.dispose(), [composer]);

  // R3F has already sized the renderer; this resizes the composer's buffers to its drawing buffer.
  useEffect(() => composer.setSize(size.width, size.height), [composer, size, dpr]);

  useFrame((_, delta) => {
    gl.info.reset();
    composer.render(delta);
  }, COMPOSER_FRAME_PRIORITY);

  return null;
}
