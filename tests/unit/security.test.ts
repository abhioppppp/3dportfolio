import { describe, expect, it } from "vitest";
import { contentSecurityPolicy, securityHeaders } from "@/config/security";

const directives = (csp: string) =>
  new Map(csp.split("; ").map((d) => [d.split(" ")[0]!, d.split(" ").slice(1)] as const));

describe("security headers (Phase 10)", () => {
  const prod = directives(contentSecurityPolicy(false));

  it("allows only this origin, with no framing, plugins or eval in production", () => {
    expect(prod.get("default-src")).toEqual(["'self'"]);
    expect(prod.get("frame-ancestors")).toEqual(["'none'"]);
    expect(prod.get("object-src")).toEqual(["'none'"]);
    expect(prod.get("script-src")).not.toContain("'unsafe-eval'");
    expect(prod.get("connect-src")).toEqual(["'self'"]);
    expect(prod.has("upgrade-insecure-requests")).toBe(true);
    for (const values of prod.values()) for (const v of values) expect(v).not.toMatch(/^https?:/);
  });

  it("adds what development tooling needs only in development", () => {
    const dev = directives(contentSecurityPolicy(true));
    expect(dev.get("script-src")).toContain("'unsafe-eval'");
    expect(dev.has("upgrade-insecure-requests")).toBe(false);
  });

  it("sends the headers §M.8 lists, once each", () => {
    const keys = securityHeaders(false).map((h) => h.key);
    expect(new Set(keys).size).toBe(keys.length);
    expect(keys).toEqual(
      expect.arrayContaining([
        "Content-Security-Policy",
        "X-Content-Type-Options",
        "Referrer-Policy",
        "Permissions-Policy",
      ]),
    );
    const permissions = securityHeaders(false).find((h) => h.key === "Permissions-Policy")!.value;
    for (const feature of ["camera=()", "microphone=()", "geolocation=()"]) expect(permissions).toContain(feature);
  });
});
