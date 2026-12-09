"use client";

import { colors } from "@/config/tokens";

/**
 * Last resort when the root layout itself fails: no fonts, tokens or Tailwind are guaranteed, so it carries its own
 * minimal inline styles in the site's colours (from the tokens).
 */
export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const link = { color: colors.starlight, textDecorationColor: colors.corona, textUnderlineOffset: "4px" } as const;
  return (
    <html lang="en">
      <body style={{ margin: 0, background: colors.void, color: colors.starlight, fontFamily: "system-ui, sans-serif" }}>
        <main style={{ maxWidth: "40rem", margin: "0 auto", padding: "20svh 1rem 0", lineHeight: 1.6 }}>
          <h1 style={{ fontSize: "1.875rem", fontWeight: 500 }}>This site did not load</h1>
          <p>Try again, or open the quick view, which has all of the same content.</p>
          <p style={{ display: "flex", gap: "1.5rem", flexWrap: "wrap" }}>
            <button type="button" onClick={reset} style={{ ...link, background: "none", border: 0, padding: 0, font: "inherit", textDecoration: "underline", cursor: "pointer", minHeight: "44px" }}>
              Try again
            </button>
            <a href="/quick" style={link}>
              Open the quick view
            </a>
          </p>
        </main>
      </body>
    </html>
  );
}
