import { describe, expect, it, vi } from "vitest";
import { integrations, projects } from "@/data";
import snapshotJson from "@/data/snapshots/github.json";
import { forbiddenReason } from "@/lib/content/forbidden";
import { fetchRepo, oldestAsOf, resolveRepos } from "@/lib/integrations/github/fetch";
import {
  findRepo,
  isIsoDay,
  parseRepo,
  readSnapshot,
  repoFromUrl,
  reposToRead,
  type GithubSnapshot,
  type RepoDetails,
} from "@/lib/integrations/github/model";

const NOW = new Date("2026-12-10T12:00:00Z");

/** A REST `GET /repos/{owner}/{repo}` body, trimmed to the fields we read. */
function apiRepo(fullName: string, patch: Record<string, unknown> = {}) {
  return {
    full_name: fullName,
    html_url: `https://github.com/${fullName}`,
    description: "A FastAPI service.",
    language: "Python",
    topics: ["fastapi", "rag"],
    pushed_at: "2026-11-03T08:00:00Z",
    homepage: "https://example.com/demo",
    stargazers_count: 4,
    ...patch,
  };
}

const snapRepo = (fullName: string, patch: Partial<RepoDetails> = {}): RepoDetails => ({
  fullName,
  url: `https://github.com/${fullName}`,
  description: "From the snapshot.",
  language: "TypeScript",
  topics: ["snapshot"],
  pushedAt: "2026-10-01",
  homepage: null,
  stars: 1,
  asOf: "2026-12-01",
  ...patch,
});

const snapshot = (...repos: RepoDetails[]): GithubSnapshot => ({ username: "o", updatedAt: "2026-12-01", repos });

const json = (body: unknown, status = 200, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", ...headers } });

/** A fetch that answers per repo name (the last two path segments). */
function fakeFetch(answer: (name: string) => Response | Error) {
  return vi.fn(async (input: RequestInfo | URL) => {
    const name = String(input).split("/repos/")[1] ?? "";
    const a = answer(decodeURIComponent(name));
    if (a instanceof Error) throw a;
    return a;
  }) as unknown as typeof fetch & ReturnType<typeof vi.fn>;
}

describe("repo names", () => {
  it("reads owner/repo from a GitHub URL only", () => {
    expect(repoFromUrl("https://github.com/abhioppppp/placed")).toBe("abhioppppp/placed");
    expect(repoFromUrl("https://github.com/abhioppppp/placed/")).toBe("abhioppppp/placed");
    expect(repoFromUrl("https://github.com/abhioppppp")).toBeNull();
    expect(repoFromUrl("https://github.com/a/b/tree/main")).toBeNull();
    expect(repoFromUrl("http://github.com/a/b")).toBeNull();
    expect(repoFromUrl("https://example.com/a/b")).toBeNull();
  });

  it("lists featured repos first, then project repos, without case-insensitive duplicates", () => {
    const names = reposToRead({ featuredRepos: ["o/One", "o/two"] }, [
      { links: { repo: "https://github.com/o/one" } },
      { links: { repo: "https://github.com/o/three" } },
      { links: { demo: "https://example.com" } },
    ]);
    expect(names).toEqual(["o/One", "o/two", "o/three"]);
  });

  it("checks real calendar days", () => {
    expect(isIsoDay("2026-12-09")).toBe(true);
    expect(isIsoDay("2026-02-30")).toBe(false);
    expect(isIsoDay("2026-12")).toBe(false);
  });
});

describe("parseRepo", () => {
  it("maps the REST body to RepoDetails", () => {
    expect(parseRepo(apiRepo("o/r"), "2026-12-10")).toEqual({
      fullName: "o/r",
      url: "https://github.com/o/r",
      description: "A FastAPI service.",
      language: "Python",
      topics: ["fastapi", "rag"],
      pushedAt: "2026-11-03",
      homepage: "https://example.com/demo",
      stars: 4,
      asOf: "2026-12-10",
    });
  });

  it("rejects bodies that are not a repository", () => {
    expect(parseRepo(null, "2026-12-10")).toBeNull();
    expect(parseRepo({ message: "Not Found" }, "2026-12-10")).toBeNull();
    expect(parseRepo(apiRepo("o/r", { html_url: "https://evil.example/o/r" }), "2026-12-10")).toBeNull();
  });

  it("falls back to the snapshot per field when a field is missing or malformed", () => {
    const repo = parseRepo(apiRepo("o/r", { language: 42, topics: "x", pushed_at: "yesterday" }), "2026-12-10", snapRepo("o/r"));
    expect(repo).toMatchObject({ language: "TypeScript", topics: ["snapshot"], pushedAt: "2026-10-01", description: "A FastAPI service." });
  });

  it("never publishes forbidden text: drops it back to the snapshot or to nothing", () => {
    const body = apiRepo("o/r", { description: "Runs in Docker", topics: ["docker", "rag", "date-of-birth"] });
    expect(parseRepo(body, "2026-12-10")).toMatchObject({ description: null, topics: ["rag"] });
    expect(parseRepo(body, "2026-12-10", snapRepo("o/r"))?.description).toBe("From the snapshot.");
  });

  it("accepts only https homepages", () => {
    for (const homepage of ["http://example.com", "javascript:alert(1)", "not a url", ""]) {
      expect(parseRepo(apiRepo("o/r", { homepage }), "2026-12-10")?.homepage).toBeNull();
    }
  });

  it("normalises whitespace and caps long descriptions", () => {
    const repo = parseRepo(apiRepo("o/r", { description: `  a\n\nb ${"x".repeat(400)}` }), "2026-12-10");
    expect(repo?.description?.startsWith("a b x")).toBe(true);
    expect(repo?.description?.length).toBe(280);
    expect(repo?.description?.endsWith("…")).toBe(true);
  });
});

describe("fetchRepo", () => {
  it("sends the API version, a user agent and the token, and nothing for a bad name", async () => {
    const f = fakeFetch(() => json(apiRepo("o/r")));
    await fetchRepo("o/r", { fetchImpl: f, token: "t0k" });
    const [url, init] = f.mock.calls[0] as [string, RequestInit];
    expect(url).toBe("https://api.github.com/repos/o/r");
    expect(init.headers).toMatchObject({ "X-GitHub-Api-Version": "2022-11-28", Authorization: "Bearer t0k" });
    expect(await fetchRepo("../etc", { fetchImpl: f })).toMatchObject({ kind: "error" });
    expect(f).toHaveBeenCalledTimes(1);
  });

  it("recognises primary and secondary rate limits", async () => {
    const primary = fakeFetch(() => json({}, 403, { "x-ratelimit-remaining": "0", "x-ratelimit-reset": "1796884159" }));
    expect(await fetchRepo("o/r", { fetchImpl: primary })).toEqual({ kind: "rate-limited", resetAt: new Date(1796884159 * 1000).toISOString() });
    const secondary = fakeFetch(() => json({}, 403, { "retry-after": "60" }));
    expect(await fetchRepo("o/r", { fetchImpl: secondary })).toMatchObject({ kind: "rate-limited" });
    expect(await fetchRepo("o/r", { fetchImpl: fakeFetch(() => json({}, 429)) })).toMatchObject({ kind: "rate-limited" });
    // A 403 that is not a rate limit is an ordinary error.
    expect(await fetchRepo("o/r", { fetchImpl: fakeFetch(() => json({}, 403, { "x-ratelimit-remaining": "12" })) })).toEqual({
      kind: "error",
      message: "HTTP 403",
    });
  });

  it("times out instead of waiting on a hung network", async () => {
    const hang = vi.fn(
      (_: RequestInfo | URL, init?: RequestInit) =>
        new Promise<Response>((_, reject) => init?.signal?.addEventListener("abort", () => reject(init.signal?.reason))),
    ) as unknown as typeof fetch;
    expect(await fetchRepo("o/r", { fetchImpl: hang, timeoutMs: 20 })).toEqual({ kind: "error", message: "timed out" });
  });
});

describe("resolveRepos: the build never fails because of GitHub", () => {
  const names = ["o/a", "o/b", "o/c"];
  const snap = snapshot(snapRepo("o/a"), snapRepo("o/b"), snapRepo("o/c"));

  it("uses live details when GitHub answers", async () => {
    const repos = await resolveRepos(names, snap, { fetchImpl: fakeFetch((n) => json(apiRepo(n))), now: NOW });
    expect(repos.map((r) => [r.fullName, r.source, r.asOf])).toEqual([
      ["o/a", "live", "2026-12-10"],
      ["o/b", "live", "2026-12-10"],
      ["o/c", "live", "2026-12-10"],
    ]);
  });

  it("with the network blocked, answers from the snapshot", async () => {
    const log = vi.fn();
    const repos = await resolveRepos(names, snap, { fetchImpl: fakeFetch(() => new TypeError("fetch failed")), now: NOW, log });
    expect(repos.map((r) => r.source)).toEqual(["snapshot", "snapshot", "snapshot"]);
    expect(repos[0]?.asOf).toBe("2026-12-01");
    expect(log).toHaveBeenCalledWith(expect.stringContaining("fetch failed"));
  });

  it("after a rate-limit answer, makes no more requests and uses the snapshot", async () => {
    const f = fakeFetch((n) => (n === "o/a" ? json(apiRepo(n)) : json({}, 403, { "x-ratelimit-remaining": "0" })));
    const repos = await resolveRepos(names, snap, { fetchImpl: f, now: NOW });
    expect(repos.map((r) => r.source)).toEqual(["live", "snapshot", "snapshot"]);
    expect(f).toHaveBeenCalledTimes(2);
  });

  it("offline mode (GITHUB_FETCH=off) makes no requests at all", async () => {
    const f = fakeFetch((n) => json(apiRepo(n)));
    const repos = await resolveRepos(names, snap, { fetchImpl: f, offline: true });
    expect(repos.map((r) => r.source)).toEqual(["snapshot", "snapshot", "snapshot"]);
    expect(f).not.toHaveBeenCalled();
  });

  it("leaves out a repo GitHub reports missing (no dead links), and one that fails with no snapshot entry", async () => {
    const f = fakeFetch((n) => (n === "o/a" ? json({ message: "Not Found" }, 404) : new TypeError("fetch failed")));
    const repos = await resolveRepos(["o/a", "o/b", "o/new"], snap, { fetchImpl: f, now: NOW });
    expect(repos.map((r) => r.fullName)).toEqual(["o/b"]);
  });

  it("treats a server error or a garbage body like an outage", async () => {
    const f = fakeFetch((n) => (n === "o/a" ? json({}, 502) : json({ unexpected: true })));
    const repos = await resolveRepos(["o/a", "o/b"], snap, { fetchImpl: f, now: NOW });
    expect(repos.map((r) => r.source)).toEqual(["snapshot", "snapshot"]);
  });

  it("dates a mixed list by its oldest entry", () => {
    expect(oldestAsOf([{ asOf: "2026-12-10" }, { asOf: "2026-12-01" }])).toBe("2026-12-01");
    expect(oldestAsOf([])).toBeNull();
  });
});

describe("the committed snapshot (data/snapshots/github.json)", () => {
  const snap = readSnapshot(snapshotJson, integrations.github.username);

  it("parses cleanly: nothing in it is dropped by the checks", () => {
    expect(snap.repos.length).toBe((snapshotJson as { repos: unknown[] }).repos.length);
    expect(snap.username).toBe(integrations.github.username);
  });

  it("covers every repo the site shows, so a build without GitHub loses nothing (else run npm run snapshot:github)", () => {
    const missing = reposToRead(integrations.github, projects).filter((n) => !findRepo(snap.repos, n));
    expect(missing).toEqual([]);
  });

  it("contains no forbidden text", () => {
    for (const r of snap.repos) {
      for (const text of [r.description, r.language, ...r.topics]) {
        if (text) expect(forbiddenReason(text), `${r.fullName}: ${text}`).toBeNull();
      }
    }
  });

  it("drops damaged entries instead of failing", () => {
    const damaged = readSnapshot({ repos: [{ fullName: "o/r" }, snapRepo("o/ok"), "junk"] }, "o");
    expect(damaged.repos.map((r) => r.fullName)).toEqual(["o/ok"]);
    expect(readSnapshot("not json", "o")).toEqual({ username: "o", updatedAt: null, repos: [] });
  });
});
