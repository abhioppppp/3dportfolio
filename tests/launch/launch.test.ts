import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import * as content from "@/data";
import { listTbd } from "@/lib/content/validate";
import { repoKey, reposToRead, type GithubSnapshot } from "@/lib/integrations/github/model";
import { knownSiteUrl } from "@/lib/seo";

/**
 * Launch readiness (blueprint §Q, Phase 10). Not part of `npm test`: these fail on purpose until the owner supplies
 * what only they can (docs/PROGRESS.md, launch blockers). Run `npm run launch:check` before the first deploy.
 */
const file = (path: string) => fileURLToPath(new URL(`../../${path}`, import.meta.url));

describe("launch readiness", () => {
  it("has no TBD left in the content", () => {
    expect(listTbd(content)).toEqual([]);
  });

  it("knows the site's own address (canonical links, sitemap, Open Graph)", () => {
    expect(knownSiteUrl()?.protocol).toBe("https:");
  });

  it("ships the resume PDF the page links to", () => {
    for (const download of content.resume.downloads) {
      expect(existsSync(file(`public${download.href}`)), download.href).toBe(true);
    }
  });

  it("ships the poster stills and the Open Graph image", () => {
    for (const path of [
      "public/stills/arrival-landscape.avif",
      "public/stills/arrival-portrait.avif",
      "app/opengraph-image.jpg",
    ]) {
      expect(existsSync(file(path)), path).toBe(true);
    }
  });

  it("has the owner's featured repositories", () => {
    expect(content.integrations.github.featuredRepos.length).toBeGreaterThan(0);
  });

  it("has a GitHub snapshot that covers every repository shown, from the last 30 days", () => {
    const snapshot = JSON.parse(readFileSync(file("data/snapshots/github.json"), "utf8")) as GithubSnapshot;
    const have = new Set(snapshot.repos.map((r) => repoKey(r.fullName)));
    expect(reposToRead(content.integrations.github, content.projects).filter((n) => !have.has(repoKey(n)))).toEqual([]);
    expect(snapshot.updatedAt).not.toBeNull();
    const ageDays = (Date.now() - Date.parse(snapshot.updatedAt ?? "")) / 86_400_000;
    expect(ageDays).toBeLessThan(30);
  });
});
