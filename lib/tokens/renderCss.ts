import type { DesignTokens } from "../../config/tokens.ts";

/** camelCase → kebab-case ("blueGiant" → "blue-giant"). */
export function kebab(name: string): string {
  return name.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();
}

function toRem(rem: number): string {
  return `${rem}rem`;
}

/**
 * Renders the Tailwind v4 theme CSS for the given tokens. Pure, so the drift test can
 * compare its output with the committed styles/tokens.css.
 */
export function renderTokensCss(t: DesignTokens): string {
  const lines: string[] = [];
  lines.push("/* Generated from config/tokens.ts by `npm run tokens`. Do not edit by hand. */");
  lines.push("");
  lines.push("@theme {");
  for (const [name, value] of Object.entries(t.colors)) {
    lines.push(`  --color-${kebab(name)}: ${value};`);
  }
  for (const [name, value] of Object.entries(t.stellar)) {
    lines.push(`  --color-star-${name.toLowerCase()}: ${value};`);
  }
  lines.push("");
  lines.push(`  --spacing: ${toRem(t.spacingUnitRem)};`);
  lines.push("");
  for (const [name, value] of Object.entries(t.typeScale)) {
    lines.push(`  --text-${name}: ${toRem(value)};`);
  }
  lines.push(
    `  --text-display: clamp(${t.displaySize.minRem}rem, 1rem + 8vw, ${t.displaySize.maxRem}rem);`,
  );
  lines.push("");
  for (const [name, px] of Object.entries(t.breakpoints)) {
    lines.push(`  --breakpoint-${name}: ${px / 16}rem;`);
  }
  lines.push("");
  for (const [name, m] of Object.entries(t.motion)) {
    lines.push(`  --ease-${kebab(name)}: ${m.css};`);
  }
  lines.push("}");
  lines.push("");
  lines.push("@theme inline {");
  lines.push("  --font-sans: var(--font-geologica), ui-sans-serif, system-ui, sans-serif;");
  lines.push("}");
  lines.push("");
  lines.push(":root {");
  lines.push(`  --scrim-opacity: ${t.scrimOpacity};`);
  lines.push(`  --display-tracking: ${t.displaySize.tracking};`);
  for (const [name, m] of Object.entries(t.motion)) {
    lines.push(`  --duration-${kebab(name)}: ${m.ms}ms;`);
  }
  lines.push("}");
  lines.push("");
  return lines.join("\n");
}
