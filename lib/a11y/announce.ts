/** Id of the page's single polite live region (docs/BLUEPRINT.md §M.4). */
export const ANNOUNCER_ID = "announcer";

/** A short delay so repeating the same message is announced again. */
const RESET_MS = 50;

/**
 * Announces an explicit change ("Email copied", "Reduced motion on"). Never used for passive scroll.
 * Writes to the DOM directly: no React state, so it works from any island.
 */
export function announce(message: string): void {
  const region = document.getElementById(ANNOUNCER_ID);
  if (!region) return;
  region.textContent = "";
  window.setTimeout(() => {
    region.textContent = message;
  }, RESET_MS);
}
