import { describe, expect, it } from "vitest";
import { experience, projects, skills } from "@/data";
import { skillLinks, skillUsage, type TechRecord } from "@/lib/content/skills";

const records: TechRecord[] = [
  { kind: "project", id: "p1", title: "P1", tech: ["a", "b", "c"] },
  { kind: "project", id: "p2", title: "P2", tech: ["b", "c", "c"] },
];

describe("skill derivation", () => {
  it("counts usage per skill, ignoring duplicates within a record", () => {
    const usage = skillUsage(records);
    expect(usage.get("a")?.map((r) => r.id)).toEqual(["p1"]);
    expect(usage.get("c")?.map((r) => r.id)).toEqual(["p1", "p2"]);
  });

  it("links skills that share a record, weighted by how many records share them", () => {
    expect(skillLinks(records)).toEqual([
      { a: "a", b: "b", weight: 1 },
      { a: "a", b: "c", weight: 1 },
      { a: "b", b: "c", weight: 2 },
    ]);
  });

  it("derives from the real data without unknown ids", () => {
    const real: TechRecord[] = [
      ...projects.map((p) => ({ kind: "project" as const, id: p.id, title: p.title, tech: p.tech })),
      ...experience.map((e) => ({ kind: "experience" as const, id: e.id, title: e.org, tech: e.tech })),
    ];
    const known = new Set(skills.map((s) => s.id));
    for (const link of skillLinks(real)) {
      expect(known.has(link.a) && known.has(link.b)).toBe(true);
    }
  });
});
