import type { Dated, PartialDate, Status } from "@/types/content";
import { TBD } from "@/types/content";

const PARTIAL_DATE = /^\d{4}(-(0[1-9]|1[0-2]))?$/;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] as const;

export function isPartialDate(value: string): value is PartialDate {
  return PARTIAL_DATE.test(value);
}

/** "2026-12" → "Dec 2026"; "2024" → "2024". */
export function formatPartialDate(value: PartialDate): string {
  const [year, month] = value.split("-");
  if (!month) return year ?? value;
  return `${MONTHS[Number(month) - 1]} ${year}`;
}

/** "YYYY-MM" for a Date, in UTC so builds are deterministic across time zones. */
export function toYearMonth(date: Date): string {
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;
}

/**
 * Compares two partial dates at the coarser of their precisions:
 * "2028" vs "2028-05" compares equal. Returns <0, 0 or >0.
 */
export function comparePartialDates(a: PartialDate, b: PartialDate): number {
  const precision = Math.min(a.length, b.length);
  return a.slice(0, precision).localeCompare(b.slice(0, precision));
}

/**
 * Status as of `now`, derived from the dates so labels never go stale in a static build.
 * Upcoming until the start month; then ongoing until the end month has passed (or forever if no end).
 * Dates are compared at their own precision, so a year-only start ("2027") stops counting as
 * upcoming on 1 January of that year: give months as soon as they are known.
 */
export function statusAt(item: Pick<Dated, "start" | "end">, now: Date): Status {
  const today = toYearMonth(now);
  if (item.start !== TBD && comparePartialDates(item.start, today) > 0) return "upcoming";
  if (item.end === null) return "in-progress";
  return comparePartialDates(item.end, today) >= 0 ? "in-progress" : "complete";
}

/** "Dec 2025 – Jan 2026", "2024 – 2028 (expected)", "Mar 2026 – Present", or `periodLabel` when set. */
export function formatRange(item: Pick<Dated, "start" | "end" | "endExpected" | "periodLabel">): string {
  if (item.periodLabel) return item.periodLabel;
  const start = item.start === TBD ? null : formatPartialDate(item.start);
  const end =
    item.end === null
      ? "Present"
      : `${formatPartialDate(item.end)}${item.endExpected ? " (expected)" : ""}`;
  return start ? `${start} – ${end}` : end;
}
