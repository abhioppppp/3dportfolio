import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { RepoList, RepoSignal, repoFacts } from "@/components/content/github";
import type { RepoDetails } from "@/lib/integrations/github/model";

const repo = (fullName: string, patch: Partial<RepoDetails> = {}): RepoDetails => ({
  fullName,
  url: `https://github.com/${fullName}`,
  description: "A FastAPI service.",
  language: "Python",
  topics: ["fastapi", "rag"],
  pushedAt: "2026-11-03",
  homepage: "https://example.com/",
  stars: 4,
  asOf: "2026-12-10",
  ...patch,
});

const ALL = { fields: ["description", "language", "topics", "updatedAt", "homepage", "stars"] as const, showStars: false };
const display = { ...ALL, fields: [...ALL.fields] };

describe("GitHub display", () => {
  it("lists only the configured fields; stars stay hidden unless showStars", () => {
    expect(repoFacts(repo("o/r"), display)).toBe("Python, updated 3 Nov 2026");
    expect(repoFacts(repo("o/r"), { ...display, showStars: true })).toBe("Python, updated 3 Nov 2026, 4 stars");
    expect(repoFacts(repo("o/r"), { fields: ["language"], showStars: true })).toBe("Python");
    expect(repoFacts(repo("o/r", { language: null }), display)).toBe("Updated 3 Nov 2026");
  });

  it("dates every list, by its oldest entry", () => {
    const html = renderToStaticMarkup(
      <RepoList repos={[repo("o/a"), repo("o/b", { asOf: "2026-12-01" })]} level={4} display={display} />,
    );
    expect(html).toContain("Repository details as of 1 Dec 2026.");
    expect(html).toContain('href="https://github.com/o/a"');
    expect(html).toContain("o/a on GitHub (opens in a new tab)");
    expect(html).toContain("<h4");
    expect(html).toContain("fastapi");
    expect(html).toContain('rel="noopener noreferrer"');
  });

  it("renders nothing for an empty list", () => {
    expect(renderToStaticMarkup(<RepoList repos={[]} level={4} display={display} />)).toBe("");
  });

  it("puts a dated signal line on a project plate", () => {
    const html = renderToStaticMarkup(<RepoSignal repo={repo("o/r")} display={display} />);
    expect(html).toContain("Python, updated 3 Nov 2026. Repository details as of 10 Dec 2026.");
    expect(html).toContain('aria-hidden="true"');
  });
});
