import type { DeviceSignals } from "./tier";

/** Query flag that lets software WebGL through (headless test browsers, debugging). Harmless in production. */
export const ALLOW_SOFTWARE_GL_PARAM = "gl";
export const ALLOW_SOFTWARE_GL_VALUE = "any";

interface NetworkInformationLike {
  saveData?: boolean;
  effectiveType?: string;
}

interface WebGlProbe {
  webgl2: boolean;
  majorPerformanceCaveat: boolean;
  gpuRenderer?: string;
}

/** Creates and releases a throwaway WebGL2 context (§J.5). Browser only. */
function probeWebGl2(): WebGlProbe {
  const tryCreate = (failIfMajorPerformanceCaveat: boolean): WebGL2RenderingContext | null => {
    try {
      return document.createElement("canvas").getContext("webgl2", { failIfMajorPerformanceCaveat });
    } catch {
      return null;
    }
  };
  const release = (gl: WebGL2RenderingContext) => gl.getExtension("WEBGL_lose_context")?.loseContext();

  const strict = tryCreate(true);
  if (strict) {
    const gpuRenderer = readRenderer(strict);
    release(strict);
    return { webgl2: true, majorPerformanceCaveat: false, gpuRenderer };
  }
  const relaxed = tryCreate(false);
  if (!relaxed) return { webgl2: false, majorPerformanceCaveat: false };
  const gpuRenderer = readRenderer(relaxed);
  release(relaxed);
  return { webgl2: true, majorPerformanceCaveat: true, gpuRenderer };
}

function readRenderer(gl: WebGL2RenderingContext): string | undefined {
  // Firefox exposes the sanitised renderer directly and deprecates the debug extension.
  const ext = navigator.userAgent.includes("Firefox") ? null : gl.getExtension("WEBGL_debug_renderer_info");
  const value: unknown = gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER);
  return typeof value === "string" ? value : undefined;
}

/** Reads every signal `guessTier` needs. Browser only; call after mount. */
export function readDeviceSignals(): DeviceSignals {
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: NetworkInformationLike };
  const gl = probeWebGl2();
  const allowSoftware =
    new URLSearchParams(window.location.search).get(ALLOW_SOFTWARE_GL_PARAM) === ALLOW_SOFTWARE_GL_VALUE;

  return {
    webgl2: gl.webgl2,
    majorPerformanceCaveat: gl.majorPerformanceCaveat && !allowSoftware,
    gpuRenderer: allowSoftware ? undefined : gl.gpuRenderer,
    coarsePointer: window.matchMedia("(pointer: coarse)").matches,
    shortSide: Math.min(window.innerWidth, window.innerHeight),
    hardwareConcurrency: nav.hardwareConcurrency,
    deviceMemory: nav.deviceMemory,
    saveData: nav.connection?.saveData === true,
    effectiveType: nav.connection?.effectiveType,
  };
}

export const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
export const FULL_MOTION_QUERY = "(prefers-reduced-motion: no-preference)";
export const FINE_POINTER_QUERY = "(pointer: fine)";
