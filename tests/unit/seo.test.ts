import { describe, expect, it } from "vitest";
import { profile, seo } from "@/data";
import { buildPersonJsonLd, buildRobots, buildSitemap, jsonLdScript, knownSiteUrl, unknownAlumni } from "@/lib/seo";

const FAKE = new URL("https://example.test/");

describe("SEO builders (§M.2)", () => {
  it("treats the TBD domain as unknown", () => {
    expect(knownSiteUrl("TBD")).toBeNull();
    expect(knownSiteUrl("https://example.test")?.href).toBe("https://example.test/");
  });

  it("emits no sitemap entries and no sitemap line until the domain is known", () => {
    expect(buildSitemap(null, "2026-12-09")).toEqual([]);
    expect(buildRobots(null)).toEqual({ rules: { userAgent: "*", allow: "/" } });
  });

  it("lists both pages and the sitemap once it is", () => {
    expect(buildSitemap(FAKE, "2026-12-09").map((e) => e.url)).toEqual([
      "https://example.test/",
      "https://example.test/quick",
    ]);
    expect(buildRobots(FAKE).sitemap).toBe("https://example.test/sitemap.xml");
  });

  it("builds a ProfilePage whose Person comes from verified data", () => {
    const ld = buildPersonJsonLd(FAKE);
    expect(ld["@type"]).toBe("ProfilePage");
    expect(ld.url).toBe("https://example.test/");
    expect(ld.mainEntity.name).toBe(profile.name);
    expect(ld.mainEntity.sameAs).toEqual(seo.jsonLd.sameAs);
    expect(ld.mainEntity.knowsAbout.length).toBeGreaterThan(0);
    expect(buildPersonJsonLd(null)).not.toHaveProperty("url");
    expect(buildPersonJsonLd(null).mainEntity).not.toHaveProperty("url");
  });

  it("names only institutions the education data has", () => {
    expect(unknownAlumni()).toEqual([]);
  });

  it("never publishes the phone number or other excluded details", () => {
    const text = JSON.stringify(buildPersonJsonLd(FAKE));
    expect(text).not.toMatch(/telephone|birthDate|gender|image/i);
  });

  it("escapes < so data can never close the script tag", () => {
    expect(jsonLdScript({ a: "</script>" })).toBe('{"a":"\u003c/script>"}');
  });
});
