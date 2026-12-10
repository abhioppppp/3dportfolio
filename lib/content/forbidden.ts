/**
 * Text that must never be published: excluded or unverified claims (docs/BLUEPRINT.md §C, owner's answers of
 * 2026-12-09) and private details (decision T-05).
 *
 * No imports, so the GitHub integration (which also runs in `scripts/snapshot-github.ts` under Node's type stripping)
 * can screen repository text with the same rules as the content test.
 */
export const FORBIDDEN_TEXT: { pattern: RegExp; reason: string }[] = [
  { pattern: /(?:\+?91[\s-]?)?\b[6-9]\d{9}\b/, reason: "phone number (T-05)" },
  { pattern: /\b(date of birth|DOB|gender)\b/i, reason: "personal detail (T-05)" },
  { pattern: /\bdocker\b/i, reason: "Docker is not a confirmed skill (C-19)" },
  { pattern: /\bOCR\b/, reason: "OCR is not part of Megabot (C-08)" },
  { pattern: /\bembeddings\b/i, reason: "embeddings is not a confirmed skill (C-21)" },
  { pattern: /professional violinist/i, reason: "use 'classically trained' (C-28)" },
  { pattern: /district[- ]level/i, reason: "badminton level not claimed (C-30)" },
  { pattern: /\b230\+/, reason: "stale LeetCode figure (C-27)" },
  { pattern: /training and placement|\bTnP\b/i, reason: "on-campus resume material is never published (T-05)" },
];

/** The first rule `text` breaks, or null. */
export function forbiddenReason(text: string): string | null {
  return FORBIDDEN_TEXT.find((rule) => rule.pattern.test(text))?.reason ?? null;
}
