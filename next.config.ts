import type { NextConfig } from "next";

/**
 * Phase 1 config. Deliberately minimal:
 * - React Compiler stays off (decision T-22).
 * - Cache Components stay off until the GitHub integration needs "use cache" (Phase 5).
 * - Security and caching headers arrive in Phase 10.
 */
const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
};

export default nextConfig;
