import { describe, expect, it } from "vitest";
import { anchorAt, offsetFor, type SectionBox } from "@/lib/animation/anchor";

// Landscape: short sections. Portrait (after rotating): taller, and shifted by the windows that open above plates.
const landscape: SectionBox[] = [
  { id: "arrival", top: 0, height: 1200 },
  { id: "education", top: 1200, height: 1000 },
  { id: "experience", top: 2200, height: 3000 },
];
const portrait: SectionBox[] = [
  { id: "arrival", top: 0, height: 1500 },
  { id: "education", top: 1500, height: 2400 },
  { id: "experience", top: 3900, height: 7000 },
];

describe("keeping the reader's place across a rotation", () => {
  it("records the section at the viewport top and how far through it the reader is", () => {
    expect(anchorAt(landscape, 0)).toEqual({ id: "arrival", fraction: 0 });
    expect(anchorAt(landscape, 1700)).toEqual({ id: "education", fraction: 0.5 });
    expect(anchorAt(landscape, 2200)).toEqual({ id: "experience", fraction: 0 });
  });

  it("restores the same share of the same section in the new layout", () => {
    const anchor = anchorAt(landscape, 2200 + 750)!;
    expect(offsetFor(anchor, portrait)).toBe(3900 + 0.25 * 7000);
  });

  it("clamps past the last section (the footer) and before the first", () => {
    expect(anchorAt(landscape, 99_999)).toEqual({ id: "experience", fraction: 1 });
    expect(anchorAt([{ id: "education", top: 300, height: 100 }], 0)).toEqual({ id: "education", fraction: 0 });
  });

  it("gives up when there is nothing to anchor to", () => {
    expect(anchorAt([], 500)).toBeNull();
    expect(offsetFor({ id: "skills", fraction: 0.5 }, portrait)).toBeNull();
  });
});
