import { experience, skills } from "@/data";
import type { Project, Status, Surface } from "@/types/content";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] as const;

/** Visible status words. Completed items show only their dates. */
export function statusLabel(status: Status): string | null {
  if (status === "in-progress") return "In progress";
  if (status === "upcoming") return "Upcoming";
  return null;
}

/** "2026-12-09" → "9 Dec 2026". */
export function formatDay(isoDay: string): string {
  const [y, m, d] = isoDay.split("-");
  return `${Number(d)} ${MONTHS[Number(m) - 1]} ${y}`;
}

/** Records shown on a surface ("universe" = `/`, "quick" = Quick View). */
export function onSurface<T extends { surfaces: readonly Surface[] }>(items: readonly T[], surface: Surface): T[] {
  return items.filter((i) => i.surfaces.includes(surface));
}

const SKILL_LABELS = new Map(skills.map((s) => [s.id, s.label]));

/** Skill id → display label. The content test guarantees every id exists. */
export function skillLabel(id: string): string {
  return SKILL_LABELS.get(id) ?? id;
}

/**
 * For projects whose code, demo and screenshots are not public (internship work): one plain sentence naming where
 * the work was done, taken from the related experience record. Null when artifacts are public.
 */
export function privateWorkNote(project: Pick<Project, "publicArtifacts" | "relatedIds">): string | null {
  if (project.publicArtifacts !== "none") return null;
  const org = experience.find((e) => project.relatedIds.includes(e.id))?.org;
  return org ? `Internship project at ${org}. Code and demo are not public.` : "Code and demo are not public.";
}
