/**
 * GitHub repository details (docs/BLUEPRINT.md §H.3): the typed model, which repos to read, and defensive parsing.
 *
 * Pure and framework-free, with relative `.ts` imports only (type imports are erased), so
 * `scripts/snapshot-github.ts` can run it under Node's built-in type stripping.
 */
import { forbiddenReason } from "../../content/forbidden.ts";
import type { GithubIntegration, Project } from "@/types/content";

/** One repository as the site shows it. Every field is checked before it can reach a page. */
export interface RepoDetails {
  /** "owner/repo", spelled as GitHub returns it. */
  fullName: string;
  /** "https://github.com/owner/repo". */
  url: string;
  description: string | null;
  language: string | null;
  topics: string[];
  /** Last push, "YYYY-MM-DD". */
  pushedAt: string | null;
  /** https only. */
  homepage: string | null;
  stars: number;
  /** The day these details were read from GitHub, "YYYY-MM-DD" (UTC). */
  asOf: string;
}

/** `data/snapshots/github.json`: the committed fallback, written by `npm run snapshot:github`. */
export interface GithubSnapshot {
  username: string;
  /** Day of the last snapshot run, null before the first. */
  updatedAt: string | null;
  repos: RepoDetails[];
}

/** Where a repo's details came from on this render. */
export type RepoSource = "live" | "snapshot";
export type ResolvedRepo = RepoDetails & { source: RepoSource };

/** GitHub's own limits: usernames are 1–39 of [A-Za-z0-9-]; repo names [A-Za-z0-9._-]. */
export const REPO_NAME = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})\/[A-Za-z0-9._-]{1,100}$/;
const REPO_URL = /^https:\/\/github\.com\/([A-Za-z0-9-]{1,39}\/[A-Za-z0-9._-]{1,100}?)\/?$/;
const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/;

const MAX_DESCRIPTION = 280;
const MAX_LANGUAGE = 40;
const MAX_TOPICS = 12;
const TOPIC = /^[a-z0-9][a-z0-9-]{0,49}$/;

/** GitHub names are case-insensitive: compare them by this key. */
export function repoKey(fullName: string): string {
  return fullName.toLowerCase();
}

/** "https://github.com/owner/repo" → "owner/repo"; null for anything else. */
export function repoFromUrl(url: string): string | null {
  return REPO_URL.exec(url)?.[1] ?? null;
}

/**
 * Every repo the site shows: the curated `featuredRepos` first, then any project's repository link on github.com.
 * Deduplicated case-insensitively, order kept.
 */
export function reposToRead(github: Pick<GithubIntegration, "featuredRepos">, projects: readonly Pick<Project, "links">[]): string[] {
  const fromProjects = projects.map((p) => (p.links.repo ? repoFromUrl(p.links.repo) : null));
  const seen = new Set<string>();
  const out: string[] = [];
  for (const name of [...github.featuredRepos, ...fromProjects]) {
    if (!name || seen.has(repoKey(name))) continue;
    seen.add(repoKey(name));
    out.push(name);
  }
  return out;
}

/** "YYYY-MM-DD" in UTC. */
export function isoDay(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function isIsoDay(value: unknown): value is string {
  if (typeof value !== "string" || !ISO_DAY.test(value)) return false;
  const d = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && isoDay(d) === value;
}

/** `undefined` = missing or malformed in the response, so the caller falls back to the snapshot's value. */
type Checked<T> = T | undefined;

/** Plain one-line text, capped, and screened with the content rules (FORBIDDEN_TEXT): never publish what they forbid. */
function cleanText(value: unknown, max: number): Checked<string | null> {
  if (value === null) return null;
  if (typeof value !== "string") return undefined;
  const text = value.replace(/\s+/g, " ").trim();
  if (!text) return null;
  if (forbiddenReason(text)) return undefined;
  return text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;
}

function cleanHomepage(value: unknown): Checked<string | null> {
  if (value === null || value === "") return null;
  if (typeof value !== "string") return undefined;
  try {
    const url = new URL(value.trim());
    return url.protocol === "https:" ? url.href : null;
  } catch {
    return null;
  }
}

function cleanTopics(value: unknown): Checked<string[]> {
  if (!Array.isArray(value)) return undefined;
  return value
    .filter((t): t is string => typeof t === "string" && TOPIC.test(t) && !forbiddenReason(t.replace(/-/g, " ")))
    .slice(0, MAX_TOPICS);
}

function cleanDay(value: unknown): Checked<string | null> {
  if (value === null) return null;
  if (typeof value !== "string") return undefined;
  const day = value.slice(0, 10);
  return isIsoDay(day) ? day : undefined;
}

function cleanCount(value: unknown): Checked<number> {
  return typeof value === "number" && Number.isInteger(value) && value >= 0 ? value : undefined;
}

function pick<T>(live: Checked<T>, fallback: T | undefined, empty: T): T {
  return live !== undefined ? live : fallback !== undefined ? fallback : empty;
}

/**
 * A REST `GET /repos/{owner}/{repo}` body → RepoDetails. Fields that are missing, malformed or forbidden take the
 * snapshot's value (§H.3: "fall back to the snapshot per field"). Null when the body is not a repository at all.
 */
export function parseRepo(json: unknown, asOf: string, fallback?: RepoDetails): RepoDetails | null {
  if (!json || typeof json !== "object") return null;
  const r = json as Record<string, unknown>;
  const fullName = typeof r.full_name === "string" && REPO_NAME.test(r.full_name) ? r.full_name : null;
  const url = typeof r.html_url === "string" ? r.html_url : "";
  if (!fullName || repoFromUrl(url)?.toLowerCase() !== fullName.toLowerCase()) return null;
  return {
    fullName,
    url: `https://github.com/${fullName}`,
    description: pick(cleanText(r.description, MAX_DESCRIPTION), fallback?.description, null),
    language: pick(cleanText(r.language, MAX_LANGUAGE), fallback?.language, null),
    topics: pick(cleanTopics(r.topics), fallback?.topics, []),
    pushedAt: pick(cleanDay(r.pushed_at), fallback?.pushedAt, null),
    homepage: pick(cleanHomepage(r.homepage), fallback?.homepage, null),
    stars: pick(cleanCount(r.stargazers_count), fallback?.stars, 0),
    asOf,
  };
}

const EMPTY_SNAPSHOT = (username: string): GithubSnapshot => ({ username, updatedAt: null, repos: [] });

/**
 * The committed snapshot file → GithubSnapshot. Entries that do not survive the same checks as live data are
 * dropped, so a hand-edited or damaged file can never break the build or publish unchecked text.
 */
export function readSnapshot(json: unknown, username: string): GithubSnapshot {
  if (!json || typeof json !== "object") return EMPTY_SNAPSHOT(username);
  const s = json as Record<string, unknown>;
  const repos = Array.isArray(s.repos) ? s.repos : [];
  return {
    username: typeof s.username === "string" ? s.username : username,
    updatedAt: isIsoDay(s.updatedAt) ? s.updatedAt : null,
    repos: repos.flatMap((entry): RepoDetails[] => {
      if (!entry || typeof entry !== "object") return [];
      const e = entry as Record<string, unknown>;
      if (!isIsoDay(e.asOf) || typeof e.fullName !== "string") return [];
      // Re-check through the live parser, so both paths share one set of rules.
      const repo = parseRepo(
        {
          full_name: e.fullName,
          html_url: e.url,
          description: e.description,
          language: e.language,
          topics: e.topics,
          pushed_at: e.pushedAt,
          homepage: e.homepage,
          stargazers_count: e.stars,
        },
        e.asOf,
      );
      return repo ? [repo] : [];
    }),
  };
}

export function findRepo<T extends RepoDetails>(repos: readonly T[], fullName: string): T | undefined {
  const key = repoKey(fullName);
  return repos.find((r) => repoKey(r.fullName) === key);
}
