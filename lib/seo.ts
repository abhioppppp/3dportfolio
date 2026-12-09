import type { MetadataRoute } from "next";
import { education, profile, seo, skills } from "@/data";
import { TBD } from "@/types/content";

/**
 * SEO builders (docs/BLUEPRINT.md §M.2–M.3). The domain is TBD (T-25), and an absolute URL that guesses it would be
 * wrong everywhere it is copied, so canonical links, the sitemap and JSON-LD `url` appear only once it is known.
 * Every builder is pure and takes the URL, so tests can pass a fake one.
 */
export function knownSiteUrl(value: string = seo.siteUrl): URL | null {
  if (value === TBD) return null;
  return new URL(value);
}

/** Paths that are their own documents. `/quick` is canonical to `/` (T-08) but still listed so it gets crawled. */
export const PUBLIC_PATHS = ["/", "/quick"] as const;

export function buildSitemap(base: URL | null, lastModified: string): MetadataRoute.Sitemap {
  if (!base) return [];
  return PUBLIC_PATHS.map((path) => ({ url: new URL(path, base).href, lastModified }));
}

export function buildRobots(base: URL | null): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    ...(base ? { sitemap: new URL("/sitemap.xml", base).href } : {}),
  };
}

/** schema.org ProfilePage with the owner as `mainEntity`, from verified data only. */
export function buildPersonJsonLd(base: URL | null) {
  const person = {
    "@type": "Person",
    name: profile.name,
    description: profile.tagline,
    email: `mailto:${profile.email}`,
    sameAs: seo.jsonLd.sameAs,
    alumniOf: seo.jsonLd.alumniOf.map((name) => ({ "@type": "CollegeOrUniversity", name })),
    knowsAbout: skills.map((s) => s.label),
    ...(base ? { url: base.href } : {}),
  };
  return {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    ...(base ? { url: base.href } : {}),
    mainEntity: person,
  };
}

/** JSON for a `<script type="application/ld+json">`, with `<` escaped so content can never close the tag. */
export function jsonLdScript(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\u003c");
}

/** Institutions in JSON-LD must be ones the education data names (guards against drift between the two). */
export function unknownAlumni(): string[] {
  const names = new Set(education.map((e) => e.institution));
  return seo.jsonLd.alumniOf.filter((n) => !names.has(n));
}
