/**
 * Security headers (docs/BLUEPRINT.md §M.8, Phase 10). Pure, so a unit test can check them; `next.config.ts` serves
 * them on every route.
 *
 * Content-Security-Policy: everything comes from this origin, nothing may frame the site, and there are no plugins,
 * foreign scripts, fonts or connections. One concession: `script-src 'unsafe-inline'`. Next streams each page's data
 * through inline scripts. Nonces would need per-request rendering (losing the static, daily-revalidated pages, §H.3),
 * and build-time hashes break when a page revalidates with new GitHub data. The site renders nothing a visitor sends,
 * so there is no injection point for inline script to exploit. `style-src 'unsafe-inline'` covers the server-rendered
 * `style` attributes (layout heights). Development adds what React's tooling and hot reload need.
 */
export interface Header {
  key: string;
  value: string;
}

export function contentSecurityPolicy(isDev: boolean): string {
  const directives: Record<string, string[]> = {
    "default-src": ["'self'"],
    "script-src": ["'self'", "'unsafe-inline'", ...(isDev ? ["'unsafe-eval'"] : [])],
    "style-src": ["'self'", "'unsafe-inline'"],
    "img-src": ["'self'", "data:", "blob:"],
    "font-src": ["'self'"],
    "connect-src": ["'self'", ...(isDev ? ["ws:"] : [])],
    "media-src": ["'self'"],
    "worker-src": ["'self'", "blob:"],
    "object-src": ["'none'"],
    "base-uri": ["'self'"],
    "form-action": ["'self'"],
    "frame-ancestors": ["'none'"],
    ...(isDev ? {} : { "upgrade-insecure-requests": [] }),
  };
  return Object.entries(directives)
    .map(([name, values]) => [name, ...values].join(" "))
    .join("; ");
}

export function securityHeaders(isDev: boolean): Header[] {
  return [
    { key: "Content-Security-Policy", value: contentSecurityPolicy(isDev) },
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    // The site uses none of these; denying them means nothing embedded could either. No microphone: sound is output only.
    {
      key: "Permissions-Policy",
      value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
    },
    // Older browsers' version of `frame-ancestors 'none'`.
    { key: "X-Frame-Options", value: "DENY" },
    { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
    // Browsers ignore it over plain HTTP, so local runs are unaffected. No includeSubDomains: the domain is not chosen.
    { key: "Strict-Transport-Security", value: "max-age=63072000" },
  ];
}

/**
 * Cache-Control for files in `public/` (§M.8). Their names carry no content hash, so they revalidate on every use
 * (cheap with ETags) instead of being cached for a year. Hashed build output (`/_next/static`) is immutable already.
 */
export const PUBLIC_FILE_CACHE = "public, max-age=0, must-revalidate";
