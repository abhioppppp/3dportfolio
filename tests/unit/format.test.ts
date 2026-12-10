import { describe, expect, it } from "vitest";
import { experience, projects } from "@/data";
import { formatDay, onSurface, privateWorkNote, statusLabel } from "@/lib/content/format";
import { builtRegions, headingId, journeyScenes, keyframeCount, keyframeIndex, keyframeScenes } from "@/lib/content/journey";

describe("content formatting", () => {
  it("formats ISO days the way the site writes dates", () => {
    expect(formatDay("2026-12-09")).toBe("9 Dec 2026");
    expect(formatDay("2027-01-30")).toBe("30 Jan 2027");
  });

  it("shows a status word only for unfinished items", () => {
    expect(statusLabel("in-progress")).toBe("In progress");
    expect(statusLabel("upcoming")).toBe("Upcoming");
    expect(statusLabel("complete")).toBeNull();
  });

  it("filters records by surface", () => {
    const items = [
      { id: "a", surfaces: ["universe", "quick"] as const },
      { id: "b", surfaces: ["quick"] as const },
    ];
    expect(onSurface(items, "universe").map((i) => i.id)).toEqual(["a"]);
    expect(onSurface(items, "quick").map((i) => i.id)).toEqual(["a", "b"]);
  });

  it("names the organisation for private internship work, and nothing for public work", () => {
    const megabot = projects.find((p) => p.publicArtifacts === "none");
    expect(megabot).toBeDefined();
    const org = experience.find((e) => megabot!.relatedIds.includes(e.id))?.org;
    expect(privateWorkNote(megabot!)).toBe(`Internship project at ${org}. Code and demo are not public.`);
    expect(privateWorkNote({ publicArtifacts: "allowed", relatedIds: [] })).toBeNull();
    expect(privateWorkNote({ publicArtifacts: "none", relatedIds: [] })).toBe("Code and demo are not public.");
  });
});

describe("journey content", () => {
  it("lists all nine scenes in order, from Arrival to Contact (the stretch scenes joined in Phase 7)", () => {
    expect(journeyScenes.map((s) => s.id)).toEqual([
      "arrival",
      "origin",
      "education",
      "experience",
      "projects",
      "skills",
      "achievements",
      "beyond",
      "contact",
    ]);
  });

  it("indexes each scene's first keyframe, counting the waypoints of the scenes before it", () => {
    let expected = 0;
    for (const s of keyframeScenes) {
      expect(keyframeIndex(s.id)).toBe(expected);
      expected += keyframeCount(s);
    }
    expect(keyframeScenes.map((s) => s.id)).toEqual(journeyScenes.map((s) => s.id));
    expect(keyframeIndex("origin")).toBe(1);
    expect(keyframeCount(journeyScenes.find((s) => s.id === "projects")!)).toBe(2);
    expect(keyframeCount(journeyScenes.find((s) => s.id === "beyond")!)).toBe(2);
    expect(headingId("education")).toBe("education-heading");
  });

  it("describes every scene, since every region exists", () => {
    expect([...builtRegions].sort()).toEqual(journeyScenes.map((s) => s.id).sort());
  });
});
