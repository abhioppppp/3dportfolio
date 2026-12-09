import { describe, expect, it } from "vitest";
import { comparePartialDates, formatPartialDate, formatRange, isPartialDate, statusAt } from "@/lib/content/dates";

describe("partial dates", () => {
  it("accepts YYYY and YYYY-MM only", () => {
    expect(isPartialDate("2026")).toBe(true);
    expect(isPartialDate("2026-12")).toBe(true);
    expect(isPartialDate("2026-13")).toBe(false);
    expect(isPartialDate("Dec 2026")).toBe(false);
  });

  it("formats", () => {
    expect(formatPartialDate("2026-12")).toBe("Dec 2026");
    expect(formatPartialDate("2024")).toBe("2024");
  });

  it("compares at the coarser precision", () => {
    expect(comparePartialDates("2028", "2028-05")).toBe(0);
    expect(comparePartialDates("2025-12", "2026-01")).toBeLessThan(0);
  });

  it("formats ranges", () => {
    expect(formatRange({ start: "2025-12", end: "2026-01" })).toBe("Dec 2025 – Jan 2026");
    expect(formatRange({ start: "2024", end: "2028", endExpected: true })).toBe("2024 – 2028 (expected)");
    expect(formatRange({ start: "2026-03", end: null })).toBe("Mar 2026 – Present");
    expect(formatRange({ start: "TBD", end: null })).toBe("Present");
  });
});

describe("statusAt", () => {
  const today = new Date(Date.UTC(2026, 11, 9)); // 2026-12-09

  it("keeps an item in progress until its end month has passed", () => {
    expect(statusAt({ start: "2026-12", end: "2027-01" }, today)).toBe("in-progress");
    expect(statusAt({ start: "2026-06", end: "2026-12" }, today)).toBe("in-progress");
    expect(statusAt({ start: "2026-06", end: "2026-11" }, today)).toBe("complete");
    expect(statusAt({ start: "2026-12", end: "2027-01" }, new Date(Date.UTC(2027, 1, 1)))).toBe("complete");
  });

  it("treats a missing end date as ongoing", () => {
    expect(statusAt({ start: "2026-03", end: null }, today)).toBe("in-progress");
  });

  it("marks future starts as upcoming", () => {
    expect(statusAt({ start: "2027", end: "2027" }, today)).toBe("upcoming");
    expect(statusAt({ start: "2027-05", end: "2027-07" }, today)).toBe("upcoming");
    expect(statusAt({ start: "2027-05", end: "2027-07" }, new Date(Date.UTC(2027, 5, 1)))).toBe("in-progress");
  });

  it("uses the period label when exact months are unknown", () => {
    expect(formatRange({ start: "2027", end: "2027", periodLabel: "Summer 2027" })).toBe("Summer 2027");
  });
});
