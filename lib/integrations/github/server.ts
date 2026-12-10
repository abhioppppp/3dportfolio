import { cache } from "react";
import { integrations, projects } from "@/data";
import snapshotJson from "@/data/snapshots/github.json";
import { resolveRepos } from "./fetch";
import { readSnapshot, reposToRead, type ResolvedRepo } from "./model";

/**
 * How often a deployed page re-reads GitHub (§H.3: "cached for a day"). Pages that show repo details export the same
 * literal as their route `revalidate` (Next needs it statically analysable there).
 */
export const GITHUB_REVALIDATE_SECONDS = 86400;

export const githubSnapshot = readSnapshot(snapshotJson, integrations.github.username);

/**
 * Repository details for every repo the site shows, read on the server during prerender (and on each daily
 * revalidation). Uses Next's data cache through `fetch`'s `next.revalidate`; Cache Components stay off.
 * `cache` shares one result between all components of a render.
 *
 * Environment (server-side only, never `NEXT_PUBLIC_*`):
 * - `GITHUB_TOKEN`: optional read-only token for the higher rate limit.
 * - `GITHUB_FETCH=off`: answer from the snapshot without touching the network.
 * - `GITHUB_API_URL`: API base, for tests.
 */
export const getGithubRepos = cache(async (): Promise<ResolvedRepo[]> => {
  const names = reposToRead(integrations.github, projects);
  if (names.length === 0) return [];
  return resolveRepos(names, githubSnapshot, {
    offline: process.env.GITHUB_FETCH === "off",
    token: process.env.GITHUB_TOKEN || undefined,
    apiUrl: process.env.GITHUB_API_URL || undefined,
    init: { next: { revalidate: GITHUB_REVALIDATE_SECONDS } },
    log: (message) => console.warn(`[github] ${message}`),
  });
});
