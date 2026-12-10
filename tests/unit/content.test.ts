import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import * as content from "@/data";
import { FORBIDDEN_TEXT, listTbd, validateContent, type Content } from "@/lib/content/validate";

describe("content data", () => {
  it("passes schema and integrity validation", () => {
    expect(validateContent(content)).toEqual([]);
  });

  it("has only the known TBD placeholders (each is a launch blocker the owner must supply)", () => {
    expect(listTbd(content).sort()).toEqual(
      [
        "seo.siteUrl",
      ].sort(),
    );
  });

  it("contains the approved project set and nothing else (T-02)", () => {
    expect(content.projects.map((p) => p.id)).toEqual([
      "megabot",
      "annvaya",
      "cinema-demand",
      "smart-mcq",
      "marketplace",
      "trekking",
    ]);
  });

  it("publishes no Megabot code, demo or repository (C-09)", () => {
    const megabot = content.projects.find((p) => p.id === "megabot");
    expect(megabot?.publicArtifacts).toBe("none");
    expect(megabot?.links).toEqual({});
  });

  it("shows leadership in the MVP Experience scene and in Quick View (T-18)", () => {
    const scene = content.scenes.find((s) => s.id === "experience");
    expect(scene?.mvp).toBe(true);
    expect(scene?.content).toContain("leadership");
    expect(content.leadership.length).toBe(4);
    for (const l of content.leadership) expect(l.surfaces).toEqual(expect.arrayContaining(["universe", "quick"]));
  });

  it("records the owner's answers", () => {
    expect(content.integrations.leetcode).toMatchObject({ solved: 321, asOf: "2026-12-09" });
    expect(content.education[0]?.minors.map((m) => m.label)).toEqual(["Minor in Management"]);
    expect(content.skills.some((s) => s.id === "nextjs")).toBe(true);
    expect(content.interests.find((i) => i.id === "violin")?.description).toMatch(/^Classically trained violinist/);
    expect(content.projects.find((p) => p.id === "annvaya")?.bullets.join(" ")).toMatch(/RAG chatbot/);
  });

  it("records the owner's details of 2026-12-09", () => {
    expect(content.experience[0]).toMatchObject({
      id: "qualcomm",
      role: "Interim Engineering Intern",
      start: "2027-06",
      end: "2027-08",
      status: "upcoming",
    });
    expect(content.education.find((e) => e.id === "iitm-bs")).toMatchObject({ start: "2024", end: "2028" });
    expect(content.profile.location).toMatch(/^Chennai/);
  });

  it("links the phone-free resume, and the file exists (T-05)", () => {
    expect(content.links.resume.href).toBe("/resume/Abhinav-Anand-Resume.pdf");
    expect(content.resume.downloads.map((d) => d.href)).toEqual([content.links.resume.href]);
    expect(existsSync(fileURLToPath(new URL("../../public/resume/Abhinav-Anand-Resume.pdf", import.meta.url)))).toBe(true);
  });

  it("starts with sound on (T-17, owner 2026-12-10)", () => {
    expect(content.audio.defaultEnabled).toBe(true);
  });
});

describe("validateContent catches problems", () => {
  const broken = (patch: (c: Content) => Content) => validateContent(patch(content));

  it("flags an unknown tech id", () => {
    const errors = broken((c) => ({
      ...c,
      projects: c.projects.map((p, i) => (i === 0 ? { ...p, tech: [...p.tech, "cobol"] } : p)),
    }));
    expect(errors).toContain('megabot: tech "cobol" is not in skills');
  });

  it("flags a phone number anywhere in display text", () => {
    const errors = broken((c) => ({ ...c, profile: { ...c.profile, location: "Call 9876543210" } }));
    expect(errors.some((e) => e.includes("phone number"))).toBe(true);
  });

  it("flags excluded claims", () => {
    const errors = broken((c) => ({
      ...c,
      skills: [...c.skills, { id: "docker", label: "Docker", categoryId: "tools-infra", aliases: [], sources: ["SUM"] }],
    }));
    expect(errors.some((e) => e.includes("C-19"))).toBe(true);
  });

  it("flags bad integration settings (§H)", () => {
    const withIntegrations = (patch: Partial<Content["integrations"]["github"]>, lc: Partial<Content["integrations"]["leetcode"]> = {}) =>
      broken((c) => ({
        ...c,
        integrations: {
          github: { ...c.integrations.github, ...patch },
          leetcode: { ...c.integrations.leetcode, ...lc },
        },
      }));
    expect(withIntegrations({ featuredRepos: ["not a repo"] })).toContain('integrations.github: "not a repo" is not an "owner/repo" name');
    expect(withIntegrations({ featuredRepos: ["o/r", "O/R"] })).toContain('integrations.github: "o/r" is listed twice');
    expect(withIntegrations({ profileUrl: "https://github.com/someone-else" })).toContain(
      "integrations.github: profileUrl does not match username",
    );
    expect(withIntegrations({}, { asOf: "2026-13-01" })).toContain('integrations.leetcode: asOf "2026-13-01" is not a YYYY-MM-DD date');
    expect(withIntegrations({}, { byDifficulty: { easy: 1, medium: 1, hard: 1 } })).toContain(
      "integrations.leetcode: easy + medium + hard must equal solved",
    );
  });

  it("flags a project repo link that is not a repository URL", () => {
    const errors = broken((c) => ({
      ...c,
      projects: c.projects.map((p) => (p.id === "annvaya" ? { ...p, links: { repo: "https://github.com/abhioppppp" } } : p)),
    }));
    expect(errors).toContain("annvaya: repo link is not a repository URL (https://github.com/owner/repo)");
  });

  it("flags an About marker that leads nowhere, or back to About", () => {
    const withTarget = (target: string) =>
      broken((c) => ({
        ...c,
        originMarkers: c.originMarkers.map((m, i) => (i === 0 ? { ...m, targetSceneId: target as never } : m)),
      }));
    expect(withTarget("nowhere")).toContain('originMarkers "nitt": target scene "nowhere" is not another scene');
    expect(withTarget("origin")).toContain('originMarkers "nitt": target scene "origin" is not another scene');
  });

  it("keeps leadership in the Experience panel and points to it from Achievements (owner, 2026-12-10)", () => {
    const achievements = content.scenes.find((s) => s.id === "achievements")!;
    expect(achievements.content).not.toContain("leadership");
    expect(achievements.heading).toBe("Achievements");
    expect(content.originMarkers.find((m) => m.id === "leadership")?.targetSceneId).toBe("experience");
  });

  it("every forbidden-text rule has a reason", () => {
    for (const rule of FORBIDDEN_TEXT) expect(rule.reason.length).toBeGreaterThan(0);
  });
});
