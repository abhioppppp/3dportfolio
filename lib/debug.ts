/** Debug output (renderer stats, the `window.__portfolioEngine` handle): always in development, `?debug=1` in production. */
export function isDebug(): boolean {
  if (process.env.NODE_ENV !== "production") return true;
  return typeof window !== "undefined" && new URLSearchParams(window.location.search).get("debug") === "1";
}
