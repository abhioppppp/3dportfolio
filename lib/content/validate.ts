import type * as Data from "@/data";
import { TBD } from "@/types/content";
import { comparePartialDates, isPartialDate } from "./dates";
import { FORBIDDEN_TEXT } from "./forbidden";
import { isIsoDay, REPO_NAME, repoFromUrl, repoKey } from "@/lib/integrations/github/model";

export type Content = typeof Data;

export { FORBIDDEN_TEXT };

/** Keys whose values are provenance, not display text. */
const NON_DISPLAY_KEYS = new Set(["sources"]);

/** Every string value in `value`, with its path. Skips provenance keys. */
export function collectStrings(value: unknown, path = ""): { path: string; text: string }[] {
  if (typeof value === "string") return [{ path, text: value }];
  if (Array.isArray(value)) return value.flatMap((v, i) => collectStrings(v, `${path}[${i}]`));
  if (value && typeof value === "object") {
    return Object.entries(value).flatMap(([k, v]) =>
      NON_DISPLAY_KEYS.has(k) ? [] : collectStrings(v, path ? `${path}.${k}` : k),
    );
  }
  return [];
}

/** Paths of every TBD placeholder: the owner still has to supply these. */
export function listTbd(content: Content): string[] {
  return collectStrings(content)
    .filter((s) => s.text === TBD)
    .map((s) => s.path);
}

function duplicates(ids: string[]): string[] {
  const seen = new Set<string>();
  return ids.filter((id) => (seen.has(id) ? true : (seen.add(id), false)));
}

/** Returns a list of human-readable problems; empty means the content is valid. */
export function validateContent(c: Content): string[] {
  const errors: string[] = [];
  const err = (msg: string) => errors.push(msg);

  // Unique ids per collection, and across everything relatedIds can point at.
  const collections: Record<string, { id: string }[]> = {
    skills: c.skills,
    skillCategories: c.skillCategories,
    experience: c.experience,
    leadership: c.leadership,
    projects: c.projects,
    education: c.education,
    schooling: c.schooling,
    certifications: c.certifications,
    achievements: c.achievements,
    interests: c.interests,
    originMarkers: c.originMarkers,
    scenes: c.scenes,
  };
  for (const [name, items] of Object.entries(collections)) {
    for (const id of duplicates(items.map((i) => i.id))) err(`${name}: duplicate id "${id}"`);
  }
  const linkable = [...c.experience, ...c.projects, ...c.education, ...c.leadership].map((i) => i.id);
  for (const id of duplicates(linkable)) err(`id "${id}" is used by more than one linkable record`);
  const linkableIds = new Set(linkable);

  // Skills and categories.
  const skillIds = new Set(c.skills.map((s) => s.id));
  const categoryIds = new Set(c.skillCategories.map((s) => s.id));
  for (const s of c.skills) {
    if (!categoryIds.has(s.categoryId)) err(`skill "${s.id}": unknown category "${s.categoryId}"`);
  }
  for (const cat of c.skillCategories) {
    if (!c.skills.some((s) => s.categoryId === cat.id)) err(`category "${cat.id}" has no skills`);
  }

  // Records with tech, relations, dates.
  for (const r of [...c.experience, ...c.projects]) {
    for (const t of r.tech) if (!skillIds.has(t)) err(`${r.id}: tech "${t}" is not in skills`);
    for (const rel of r.relatedIds) if (!linkableIds.has(rel)) err(`${r.id}: relatedId "${rel}" not found`);
    const upcoming = "status" in r && r.status === "upcoming";
    if (r.bullets.length === 0 && !upcoming) err(`${r.id}: no bullets`);
  }
  for (const r of [...c.experience, ...c.leadership, ...c.education]) {
    if (r.start !== TBD && !isPartialDate(r.start)) err(`${r.id}: bad start date "${r.start}"`);
    if (r.end !== null && !isPartialDate(r.end)) err(`${r.id}: bad end date "${r.end}"`);
    if (r.start !== TBD && r.end !== null && comparePartialDates(r.start, r.end) > 0) {
      err(`${r.id}: start is after end`);
    }
  }
  for (const p of c.projects) {
    if (!isPartialDate(p.date)) err(`${p.id}: bad date "${p.date}"`);
    if (p.publicArtifacts === "none" && Object.keys(p.links).length > 0) {
      err(`${p.id}: has links but publicArtifacts is "none"`);
    }
    for (const href of Object.values(p.links)) {
      if (href && !href.startsWith("https://")) err(`${p.id}: link must be https: ${href}`);
    }
  }
  for (const id of duplicates(c.projects.map((p) => String(p.order)))) err(`projects: duplicate order ${id}`);

  // Provenance and visibility.
  const sourced = [
    c.profile,
    ...c.skills,
    ...c.experience,
    ...c.leadership,
    ...c.projects,
    ...c.education,
    ...c.schooling,
    ...c.certifications,
    ...c.achievements,
    ...c.interests,
    ...c.originMarkers,
  ];
  for (const r of sourced) {
    if (r.sources.length === 0) err(`${"id" in r ? r.id : "profile"}: no sources`);
  }
  const surfaced = [
    ...c.experience,
    ...c.leadership,
    ...c.projects,
    ...c.education,
    ...c.schooling,
    ...c.certifications,
    ...c.achievements,
    ...c.interests,
  ];
  for (const r of surfaced) if (r.surfaces.length === 0) err(`${r.id}: shown nowhere (empty surfaces)`);

  // Scenes: orders 1..n, content keys exist.
  const orders = c.scenes.map((s) => s.order).sort((a, b) => a - b);
  orders.forEach((o, i) => {
    if (o !== i + 1) err(`scenes: orders must run 1..${orders.length}`);
  });

  // Origin markers lead to scenes that exist, never to their own.
  const sceneIds = new Set(c.scenes.map((s) => s.id));
  for (const m of c.originMarkers) {
    if (!sceneIds.has(m.targetSceneId) || m.targetSceneId === "origin") {
      err(`originMarkers "${m.id}": target scene "${m.targetSceneId}" is not another scene`);
    }
  }

  // Integrations (§H).
  const { github, leetcode } = c.integrations;
  if (github.profileUrl !== `https://github.com/${github.username}`) err("integrations.github: profileUrl does not match username");
  for (const name of github.featuredRepos) {
    if (!REPO_NAME.test(name)) err(`integrations.github: "${name}" is not an "owner/repo" name`);
  }
  for (const name of duplicates(github.featuredRepos.map(repoKey))) err(`integrations.github: "${name}" is listed twice`);
  for (const p of c.projects) {
    if (p.links.repo?.startsWith("https://github.com/") && !repoFromUrl(p.links.repo)) {
      err(`${p.id}: repo link is not a repository URL (https://github.com/owner/repo)`);
    }
  }
  if (!leetcode.profileUrl.startsWith("https://")) err("integrations.leetcode: profileUrl must be https");
  if (!Number.isInteger(leetcode.solved) || leetcode.solved < 0) err("integrations.leetcode: solved must be a whole number");
  if (!isIsoDay(leetcode.asOf)) err(`integrations.leetcode: asOf "${leetcode.asOf}" is not a YYYY-MM-DD date`);
  const split = leetcode.byDifficulty;
  if (split && split.easy + split.medium + split.hard !== leetcode.solved) {
    err("integrations.leetcode: easy + medium + hard must equal solved");
  }

  // External links.
  for (const [id, link] of Object.entries(c.links)) {
    if (link.external && link.href !== TBD && !link.href.startsWith("https://")) {
      err(`links.${id}: external link must be https`);
    }
  }

  // Text that must never be published.
  for (const { path, text } of collectStrings(c)) {
    for (const rule of FORBIDDEN_TEXT) {
      if (rule.pattern.test(text)) err(`${path}: ${rule.reason}`);
    }
  }

  return errors;
}
