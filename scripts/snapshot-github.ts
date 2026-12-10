/**
 * Refreshes data/snapshots/github.json, the committed fallback the build uses when GitHub is unreachable or
 * rate-limiting (docs/BLUEPRINT.md §H.3). Run `npm run snapshot:github` after changing `featuredRepos` or a project's
 * repository link, and commit the result. Set GITHUB_TOKEN for the higher rate limit.
 *
 * Strict, unlike the build: if any repo cannot be read live, the file is left unchanged and the run fails.
 * Uses Node's built-in TypeScript type stripping (relative imports with .ts extensions, no aliases).
 */
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { integrations } from "../data/integrations.ts";
import { projects } from "../data/projects.ts";
import { fetchRepo } from "../lib/integrations/github/fetch.ts";
import { isoDay, parseRepo, reposToRead, type GithubSnapshot, type RepoDetails } from "../lib/integrations/github/model.ts";

const outFile = fileURLToPath(new URL("../data/snapshots/github.json", import.meta.url));
const today = isoDay(new Date());
const names = reposToRead(integrations.github, projects);
const repos: RepoDetails[] = [];
const failures: string[] = [];

for (const name of names) {
  const outcome = await fetchRepo(name, {
    token: process.env.GITHUB_TOKEN || undefined,
    apiUrl: process.env.GITHUB_API_URL || undefined,
  });
  if (outcome.kind !== "ok") {
    failures.push(`${name}: ${outcome.kind === "error" ? outcome.message : outcome.kind}`);
    if (outcome.kind === "rate-limited") break;
    continue;
  }
  const repo = parseRepo(outcome.json, today);
  if (repo) repos.push(repo);
  else failures.push(`${name}: unexpected response`);
}

if (failures.length > 0) {
  console.error(`Snapshot not written. Could not read:\n  ${failures.join("\n  ")}`);
  process.exit(1);
}

const snapshot: GithubSnapshot = { username: integrations.github.username, updatedAt: today, repos };
writeFileSync(outFile, `${JSON.stringify(snapshot, null, 2)}\n`, "utf8");
console.log(`Wrote ${outFile}: ${repos.length} repo${repos.length === 1 ? "" : "s"} as of ${today}.`);
