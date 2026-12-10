import type { NextConfig } from "next";

/**
 * Phase 1 config. Deliberately minimal:
 * - React Compiler stays off (decision T-22).
 * - Cache Components stay off. Phase 5 did not need "use cache": GitHub details use fetch's `next.revalidate` and a
 *   route `revalidate` (the previous caching model), which keeps both pages static with a daily refresh.
 * - Security and caching headers arrive in Phase 10.
 */
const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
};

export default nextConfig;
