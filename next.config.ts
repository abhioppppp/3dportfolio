import type { NextConfig } from "next";
import { PUBLIC_FILE_CACHE, securityHeaders } from "./config/security";

const isDev = process.env.NODE_ENV === "development";

/**
 * - React Compiler stays off (decision T-22).
 * - Cache Components stay off. Phase 5 did not need "use cache": GitHub details use fetch's `next.revalidate` and a
 *   route `revalidate` (the previous caching model), which keeps both pages static with a daily refresh.
 * - Security headers on every route and caching for `public/` files (Phase 10, config/security.ts).
 */
const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders(isDev) },
      { source: "/resume/:file*", headers: [{ key: "Cache-Control", value: PUBLIC_FILE_CACHE }] },
      { source: "/stills/:file*", headers: [{ key: "Cache-Control", value: PUBLIC_FILE_CACHE }] },
    ];
  },
};

export default nextConfig;
