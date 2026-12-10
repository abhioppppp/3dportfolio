/**
 * Reading repository details from the GitHub REST API (docs/BLUEPRINT.md §H.3). Never throws: every failure becomes
 * an outcome, and `resolveRepos` answers from the committed snapshot instead, so the build never fails because
 * GitHub is down, slow or rate-limiting.
 *
 * Framework-free (relative `.ts` imports only) so `scripts/snapshot-github.ts` shares it. The Next-specific caching
 * lives in `./server.ts`.
 */
import { findRepo, isoDay, parseRepo, REPO_NAME, type GithubSnapshot, type ResolvedRepo } from "./model.ts";

export const GITHUB_API = "https://api.github.com";
/** A slow answer should not hold up a build: after this, use the snapshot. */
export const FETCH_TIMEOUT_MS = 8000;

export type FetchOutcome =
  | { kind: "ok"; json: unknown }
  /** Deleted, renamed away or made private. */
  | { kind: "not-found" }
  /** Primary (403/429 with no requests left) or secondary (Retry-After) limit. */
  | { kind: "rate-limited"; resetAt: string | null }
  | { kind: "error"; message: string };

export interface FetchOptions {
  fetchImpl?: typeof fetch;
  /** Optional fine-grained, read-only token (5,000 requests/hour instead of 60). Server-side only. */
  token?: string | undefined;
  /** Defaults to GITHUB_API. Tests (and a build with the network blocked) point this elsewhere. */
  apiUrl?: string | undefined;
  timeoutMs?: number;
  /** Extra request options, e.g. Next's `{ next: { revalidate } }`. */
  init?: RequestInit;
}

function rateLimit(res: Response): FetchOutcome | null {
  const remaining = res.headers.get("x-ratelimit-remaining");
  const limited = res.status === 429 || (res.status === 403 && (remaining === "0" || res.headers.has("retry-after")));
  if (!limited) return null;
  const reset = Number(res.headers.get("x-ratelimit-reset"));
  return { kind: "rate-limited", resetAt: Number.isFinite(reset) && reset > 0 ? new Date(reset * 1000).toISOString() : null };
}

/** `GET /repos/{owner}/{repo}`. */
export async function fetchRepo(fullName: string, opts: FetchOptions = {}): Promise<FetchOutcome> {
  if (!REPO_NAME.test(fullName)) return { kind: "error", message: `not an "owner/repo" name: ${fullName}` };
  const [owner = "", repo = ""] = fullName.split("/");
  const base = (opts.apiUrl || GITHUB_API).replace(/\/+$/, "");
  const url = `${base}/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`;
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "portfolio-build",
  };
  if (opts.token) headers.Authorization = `Bearer ${opts.token}`;
  try {
    const res = await (opts.fetchImpl ?? fetch)(url, {
      ...opts.init,
      headers,
      signal: AbortSignal.timeout(opts.timeoutMs ?? FETCH_TIMEOUT_MS),
    });
    const limited = rateLimit(res);
    if (limited) return limited;
    if (res.status === 404 || res.status === 451) return { kind: "not-found" };
    if (!res.ok) return { kind: "error", message: `HTTP ${res.status}` };
    return { kind: "ok", json: await res.json() };
  } catch (e) {
    const name = e instanceof Error ? e.name : "";
    const message = name === "TimeoutError" || name === "AbortError" ? "timed out" : e instanceof Error ? e.message : String(e);
    return { kind: "error", message };
  }
}

export interface ResolveOptions extends FetchOptions {
  /** Skip the network and answer from the snapshot (`GITHUB_FETCH=off`). */
  offline?: boolean;
  now?: Date;
  log?: (message: string) => void;
}

/**
 * Details for each repo in `fullNames`, in that order. Live where GitHub answers; otherwise the snapshot's entry.
 * After a rate-limit answer no further requests are made. A repo GitHub reports as missing is left out (a link to it
 * would be dead), and so is one that fails with no snapshot entry.
 */
export async function resolveRepos(
  fullNames: readonly string[],
  snapshot: GithubSnapshot,
  opts: ResolveOptions = {},
): Promise<ResolvedRepo[]> {
  const log = opts.log ?? (() => {});
  const today = isoDay(opts.now ?? new Date());
  let rateLimited = opts.offline ?? false;
  const out: ResolvedRepo[] = [];

  for (const name of fullNames) {
    const snap = findRepo(snapshot.repos, name);
    const fromSnapshot = (why: string) => {
      if (snap) out.push({ ...snap, source: "snapshot" });
      else log(`${name}: ${why}, and it is not in the snapshot; left out. Run npm run snapshot:github.`);
    };

    if (rateLimited) {
      fromSnapshot(opts.offline ? "offline" : "rate-limited");
      continue;
    }
    const outcome = await fetchRepo(name, opts);
    switch (outcome.kind) {
      case "ok": {
        const repo = parseRepo(outcome.json, today, snap);
        if (repo) out.push({ ...repo, source: "live" });
        else {
          log(`${name}: unexpected response; using the snapshot.`);
          fromSnapshot("unexpected response");
        }
        break;
      }
      case "not-found":
        log(`${name}: not found on GitHub (deleted, renamed or private); left out.`);
        break;
      case "rate-limited":
        rateLimited = true;
        log(`rate-limited${outcome.resetAt ? ` until ${outcome.resetAt}` : ""}; using the snapshot for the rest.`);
        fromSnapshot("rate-limited");
        break;
      case "error":
        log(`${name}: ${outcome.message}; using the snapshot.`);
        fromSnapshot(outcome.message);
        break;
    }
  }
  return out;
}

/** The oldest "as of" among `repos`: the honest date for a list that mixes live and snapshot entries. */
export function oldestAsOf(repos: readonly { asOf: string }[]): string | null {
  return repos.reduce<string | null>((min, r) => (min === null || r.asOf < min ? r.asOf : min), null);
}
