import { integrations } from "@/data";
import { formatDay } from "@/lib/content/format";
import { oldestAsOf } from "@/lib/integrations/github/fetch";
import { findRepo, type RepoDetails } from "@/lib/integrations/github/model";
import { getGithubRepos } from "@/lib/integrations/github/server";
import type { GithubIntegration } from "@/types/content";
import { Heading, textLinkClass, type HeadingLevel } from "./primitives";

/**
 * GitHub details (docs/BLUEPRINT.md §H.3). Server components only: the data is read at build time and on the daily
 * revalidation, so no request ever leaves a visitor's browser for GitHub. Every list carries its "as of" date.
 */
type Display = Pick<GithubIntegration, "fields" | "showStars">;
const DEFAULT_DISPLAY: Display = integrations.github;

/** "Python, updated 3 Nov 2026, 4 stars": only the fields the config asks for. */
export function repoFacts(repo: RepoDetails, display: Display = DEFAULT_DISPLAY): string {
  const has = (f: Display["fields"][number]) => display.fields.includes(f);
  const text = [
    has("language") && repo.language,
    has("updatedAt") && repo.pushedAt && `updated ${formatDay(repo.pushedAt)}`,
    has("stars") && display.showStars && `${repo.stars} ${repo.stars === 1 ? "star" : "stars"}`,
  ]
    .filter(Boolean)
    .join(", ");
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/**
 * Decorative marker: the plate's "signal beacon" (§H.3). Static on purpose: the reduced-motion reset in globals.css
 * shortens animations but keeps infinite ones looping, which would make a pulse flicker.
 */
function Beacon() {
  return <span aria-hidden="true" className="inline-block size-1.5 shrink-0 -translate-y-px rotate-45 bg-corona" />;
}

/** One line under a project's links: what GitHub says about its repository, and when it said it. */
export function RepoSignal({ repo, display = DEFAULT_DISPLAY }: { repo: RepoDetails; display?: Display }) {
  const facts = repoFacts(repo, display);
  return (
    <p className="flex items-baseline gap-2 text-sm text-dust" data-repo={repo.fullName}>
      <Beacon />
      <span className="tabular">
        {facts && `${facts}. `}Repository details as of {formatDay(repo.asOf)}.
      </span>
    </p>
  );
}

/** A plain list of repositories (Quick View, §H.3): name, description, language, topics, link. */
export function RepoList({
  repos,
  level,
  display = DEFAULT_DISPLAY,
}: {
  repos: readonly RepoDetails[];
  level: HeadingLevel;
  display?: Display;
}) {
  const asOf = oldestAsOf(repos);
  if (!asOf) return null;
  const has = (f: Display["fields"][number]) => display.fields.includes(f);
  return (
    <div className="space-y-4" data-repo-list="">
      <ul className="space-y-5">
        {repos.map((r) => {
          const facts = repoFacts(r, display);
          return (
            <li key={r.fullName} className="space-y-1">
              <Heading level={level} className="text-base font-medium">
                <a
                  href={r.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${r.fullName} on GitHub (opens in a new tab)`}
                  className={textLinkClass}
                >
                  {r.fullName}
                </a>
              </Heading>
              {has("description") && r.description && <p>{r.description}</p>}
              {facts && <p className="tabular text-sm text-dust">{facts}</p>}
              {has("topics") && r.topics.length > 0 && (
                <ul aria-label={`${r.fullName} topics`} className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-blue-giant">
                  {r.topics.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              )}
              {has("homepage") && r.homepage && (
                <a
                  href={r.homepage}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${r.fullName} website (opens in a new tab)`}
                  className={`${textLinkClass} text-sm`}
                >
                  Website
                </a>
              )}
            </li>
          );
        })}
      </ul>
      <p className="tabular text-sm text-dust">Repository details as of {formatDay(asOf)}.</p>
    </div>
  );
}

/** The curated `featuredRepos`, under their own heading. Renders nothing while the list is empty. */
export async function FeaturedRepos({ level }: { level: HeadingLevel }) {
  const all = await getGithubRepos();
  const featured = integrations.github.featuredRepos.flatMap((name) => findRepo(all, name) ?? []);
  if (featured.length === 0) return null;
  const itemLevel = Math.min(level + 1, 4) as HeadingLevel;
  return (
    <>
      <Heading level={level} className="text-lg font-medium text-starlight">
        Repositories
      </Heading>
      <RepoList repos={featured} level={itemLevel} />
    </>
  );
}
