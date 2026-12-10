/**
 * Keeping the reader's place when the layout changes width, e.g. a phone or tablet rotating (docs/BLUEPRINT.md §Q
 * Phase 6). Pixel offsets mean nothing across a rotation: every section changes height, and portrait opens windows
 * that landscape does not have. So the place is kept as "this far through this section". Pure.
 */
export interface SectionBox {
  id: string;
  /** Document offset of the section's top, px. */
  top: number;
  height: number;
}

export interface ScrollAnchor {
  id: string;
  /** 0 at the section's top, 1 at its bottom. */
  fraction: number;
}

/** The section at the viewport's top edge and how far through it the reader is. `sections` in document order. */
export function anchorAt(sections: readonly SectionBox[], scrollY: number): ScrollAnchor | null {
  let current: SectionBox | undefined;
  for (const s of sections) {
    if (s.top <= scrollY + 0.5) current = s;
    else break;
  }
  current ??= sections[0];
  if (!current) return null;
  const fraction = current.height > 0 ? (scrollY - current.top) / current.height : 0;
  return { id: current.id, fraction: Math.min(1, Math.max(0, fraction)) };
}

/** The scroll offset that puts the reader back at `anchor` in the new layout, or null if its section is gone. */
export function offsetFor(anchor: ScrollAnchor, sections: readonly SectionBox[]): number | null {
  const s = sections.find((b) => b.id === anchor.id);
  return s ? Math.max(0, s.top + anchor.fraction * s.height) : null;
}
