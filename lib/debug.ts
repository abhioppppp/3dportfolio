/** Debug output (renderer stats, the `window.__portfolioEngine` handle): always in development, `?debug=1` in production. */
export function isDebug(): boolean {
  if (process.env.NODE_ENV !== "production") return true;
  return typeof window !== "undefined" && new URLSearchParams(window.location.search).get("debug") === "1";
}

/** A debug-only URL switch such as `?debug=1&post=0`; always false outside debug, so visitors cannot trip it. */
export function debugParam(name: string): string | null {
  if (!isDebug() || typeof window === "undefined") return null;
  return new URLSearchParams(window.location.search).get(name);
}
