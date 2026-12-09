/**
 * Derived skill data for the Skills scene (docs/BLUEPRINT.md §B, Scene 6).
 * Nothing here is typed in by hand: usage and links come from the records that list each skill.
 */

export interface TechRecord {
  kind: "project" | "experience";
  id: string;
  title: string;
  tech: readonly string[];
}

export interface SkillLink {
  a: string;
  b: string;
  /** Number of records that list both skills. */
  weight: number;
}

/** skill id → records that list it, in input order. */
export function skillUsage(records: readonly TechRecord[]): Map<string, TechRecord[]> {
  const usage = new Map<string, TechRecord[]>();
  for (const record of records) {
    for (const skillId of new Set(record.tech)) {
      const list = usage.get(skillId);
      if (list) list.push(record);
      else usage.set(skillId, [record]);
    }
  }
  return usage;
}

/** Undirected links between skills that appear in the same record, with a < b and sorted for determinism. */
export function skillLinks(records: readonly TechRecord[]): SkillLink[] {
  const weights = new Map<string, number>();
  for (const record of records) {
    const ids = [...new Set(record.tech)].sort();
    for (let i = 0; i < ids.length; i++) {
      for (let j = i + 1; j < ids.length; j++) {
        const key = `${ids[i]}|${ids[j]}`;
        weights.set(key, (weights.get(key) ?? 0) + 1);
      }
    }
  }
  return [...weights.entries()]
    .map(([key, weight]) => {
      const [a = "", b = ""] = key.split("|");
      return { a, b, weight };
    })
    .sort((x, y) => x.a.localeCompare(y.a) || x.b.localeCompare(y.b));
}
