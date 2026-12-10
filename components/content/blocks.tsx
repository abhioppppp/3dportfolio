import {
  achievements,
  certifications,
  education,
  experience,
  integrations,
  interests,
  leadership,
  projects,
  schooling,
  skillCategories,
  skills,
} from "@/data";
import { formatPartialDate } from "@/lib/content/dates";
import { formatDay, onSurface, privateWorkNote } from "@/lib/content/format";
import { articleId } from "@/lib/content/ids";
import { findRepo, repoFromUrl } from "@/lib/integrations/github/model";
import { getGithubRepos } from "@/lib/integrations/github/server";
import type { ReactNode } from "react";
import type { Surface } from "@/types/content";
import { RepoSignal } from "./github";
import { Bullets, DateLine, DateStatus, Heading, TechList, textLinkClass, type HeadingLevel } from "./primitives";

/**
 * Content blocks shared by the universe sections (`/`) and Quick View (`/quick`), so both always say the same thing.
 * Each block takes the surface (which records to show) and the heading level of its items.
 */
interface BlockProps {
  surface: Surface;
  level: HeadingLevel;
  /**
   * Optional control placed in each record's article, top right (the universe's "Focus" buttons). Passed in by the
   * caller, so Quick View never bundles it.
   */
  action?: (recordId: string) => ReactNode;
}

const itemTitle = "text-lg font-medium text-starlight";
/** Room for an action in the top-right corner, so a heading never runs under it. */
const titleWithAction = `${itemTitle} pr-24`;
const stack = "space-y-8";

export function ExperienceBlock({ surface, level, action }: BlockProps) {
  return (
    <div className={stack}>
      {onSurface(experience, surface).map((e) => (
        <article key={e.id} id={articleId("experience", e.id)} className="relative space-y-2">
          <Heading level={level} className={action ? titleWithAction : itemTitle}>
            {e.role}, {e.org}
          </Heading>
          {action?.(e.id)}
          <DateLine item={e} />
          <Bullets items={e.bullets} />
          <TechList ids={e.tech} label={`Technologies used at ${e.shortOrg}`} />
        </article>
      ))}
    </div>
  );
}

export function LeadershipBlock({ surface, level }: BlockProps) {
  return (
    <div className={stack}>
      {onSurface(leadership, surface).map((l) => (
        <article key={l.id} className="space-y-2">
          <Heading level={level} className={itemTitle}>
            {l.role}
          </Heading>
          <p className="text-sm text-dust">{l.organisation}</p>
          <DateLine item={l} />
          <p>{l.summary}</p>
        </article>
      ))}
    </div>
  );
}

export function EducationBlock({ surface, level, action }: BlockProps) {
  return (
    <div className={stack}>
      {onSurface(education, surface).map((ed) => (
        <article key={ed.id} id={articleId("education", ed.id)} className="relative space-y-2">
          <Heading level={level} className={action ? titleWithAction : itemTitle}>
            {ed.institution}
          </Heading>
          {action?.(ed.id)}
          <p>
            {ed.programme}
            {ed.mode === "online" && <span className="text-dust"> (online degree)</span>}
          </p>
          <DateLine item={ed} />
          {ed.grade && (
            <p className="tabular text-sm text-dust">
              {ed.grade}
              {ed.gradeAsOf && ` (as of ${formatPartialDate(ed.gradeAsOf)})`}
            </p>
          )}
          {ed.minors.length > 0 && <p className="text-sm">{ed.minors.map((m) => m.label).join(", ")}</p>}
          {ed.milestones.length > 0 && (
            <ul aria-label={`${ed.shortName} progress`} className="space-y-1 text-sm">
              {ed.milestones.map((m) => (
                <li key={m.id}>
                  {m.label}
                  <span className="text-dust">
                    {m.status === "complete" ? ", completed" : m.status === "in-progress" ? ", in progress" : ", upcoming"}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </article>
      ))}
    </div>
  );
}

export function CertificationBlock({ surface }: { surface: Surface }) {
  return (
    <ul className="space-y-3">
      {onSurface(certifications, surface).map((c) => (
        <li key={c.id}>
          <span className="text-starlight">{c.title}</span>
          <span className="block text-sm text-dust">
            {[c.platform, c.issuer].filter(Boolean).join(", ")}
            {(c.platform || c.issuer) && ": "}
            <span className="tabular">{c.score}</span>
            {c.distinction && `, ${c.distinction.charAt(0).toLowerCase()}${c.distinction.slice(1)}`}
          </span>
        </li>
      ))}
    </ul>
  );
}

/** Class XII and X: Quick View only, without school names (T-23). */
export function SchoolingBlock() {
  return (
    <ul className="space-y-1">
      {onSurface(schooling, "quick").map((s) => (
        <li key={s.id} className="tabular">
          {s.level}, {s.board}, {s.year}: {s.score}
        </li>
      ))}
    </ul>
  );
}

const sortedProjects = [...projects].sort((a, b) => a.order - b.order);

/** Async: a project with a GitHub repository shows what GitHub says about it, read at build time (§H.3). */
export async function ProjectBlock({ surface, level, action }: BlockProps) {
  const repos = await getGithubRepos();
  return (
    <div className={stack}>
      {onSurface(sortedProjects, surface).map((p) => {
        const note = privateWorkNote(p);
        const projectLinks = [
          p.links.repo && { href: p.links.repo, label: "Repository" },
          p.links.demo && { href: p.links.demo, label: "Live demo" },
          p.links.caseStudy && { href: p.links.caseStudy, label: "Case study" },
        ].filter((l): l is { href: string; label: string } => Boolean(l));
        const repoName = p.links.repo ? repoFromUrl(p.links.repo) : null;
        const repo = repoName ? findRepo(repos, repoName) : undefined;
        return (
          <article key={p.id} id={articleId("project", p.id)} className="relative space-y-2">
            <Heading level={level} className={action ? titleWithAction : itemTitle}>
              {p.title}
            </Heading>
            {action?.(p.id)}
            {p.subtitle && <p className="text-sm text-dust">{p.subtitle}</p>}
            <DateStatus date={p.date} status={p.status} />
            {p.role && <p className="text-sm">{p.role}</p>}
            <Bullets items={p.bullets} />
            <TechList ids={p.tech} label={`Technologies used in ${p.title}`} />
            {note && <p className="text-sm text-dust">{note}</p>}
            {projectLinks.length > 0 && (
              <ul className="flex flex-wrap gap-x-6">
                {projectLinks.map((l) => (
                  <li key={l.label}>
                    <a
                      href={l.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${p.title}: ${l.label} (opens in a new tab)`}
                      className={textLinkClass}
                    >
                      {l.label}
                    </a>
                  </li>
                ))}
              </ul>
            )}
            {repo && <RepoSignal repo={repo} />}
          </article>
        );
      })}
    </div>
  );
}

const sortedCategories = [...skillCategories].sort((a, b) => a.order - b.order);

/** Grouped skills. No proficiency levels anywhere (§B Scene 6). */
export function SkillBlock({ level }: { level: HeadingLevel }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2">
      {sortedCategories.map((cat) => {
        const inCat = skills.filter((s) => s.categoryId === cat.id);
        if (inCat.length === 0) return null;
        return (
          <div key={cat.id} className="space-y-2">
            <Heading level={level} className="text-base font-medium text-starlight">
              {cat.label}
            </Heading>
            <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-blue-giant">
              {inCat.map((s) => (
                <li key={s.id}>{s.label}</li>
              ))}
            </ul>
          </div>
        );
      })}
    </div>
  );
}

export function AchievementBlock({ surface }: { surface: Surface }) {
  return (
    <ul className="list-[square] space-y-1.5 pl-5 marker:text-blue-giant">
      {onSurface(achievements, surface).map((a) => (
        <li key={a.id}>
          {a.title}
          {a.detail && <span className="text-dust"> {a.detail}</span>}
        </li>
      ))}
    </ul>
  );
}

/**
 * LeetCode: manual values only, always shown with their date (T-16, §H.4). The difficulty split, contest figures and
 * badges appear only once the owner fills them in.
 */
export function LeetcodeLine() {
  const { leetcode } = integrations;
  const { byDifficulty: split, contest, badges } = leetcode;
  return (
    <div className="space-y-1">
      <p>
        <span className="tabular">{leetcode.solved}</span> problems solved on{" "}
        <a
          href={leetcode.profileUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="LeetCode profile (opens in a new tab)"
          className={textLinkClass}
        >
          LeetCode
        </a>
        <span className="tabular text-dust">, as of {formatDay(leetcode.asOf)}</span>
      </p>
      {split && (
        <p className="tabular text-sm text-dust">
          {split.easy} easy, {split.medium} medium, {split.hard} hard
        </p>
      )}
      {contest && (
        <p className="tabular text-sm text-dust">
          Contest rating {contest.rating}, {contest.attended} {contest.attended === 1 ? "contest" : "contests"} attended
        </p>
      )}
      {badges && badges.length > 0 && (
        <ul aria-label="LeetCode badges" className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-blue-giant">
          {badges.map((b) => (
            <li key={b}>{b}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function InterestBlock({ surface }: { surface: Surface }) {
  return (
    <ul className="list-[square] space-y-1.5 pl-5 marker:text-blue-giant">
      {onSurface(interests, surface).map((i) => (
        <li key={i.id}>{i.description}</li>
      ))}
    </ul>
  );
}
