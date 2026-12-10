import type { ReactNode } from "react";
import { formatPartialDate, formatRange, statusAt } from "@/lib/content/dates";
import { skillLabel, statusLabel } from "@/lib/content/format";
import type { Dated, LinkItem, PartialDate, Status } from "@/types/content";

export type HeadingLevel = 2 | 3 | 4;

/** A heading at a level chosen by the caller, so blocks nest correctly on both pages (§M.4: no skipped levels). */
export function Heading({ level, className, children }: { level: HeadingLevel; className?: string; children: ReactNode }) {
  const Tag = `h${level}` as const;
  return <Tag className={className}>{children}</Tag>;
}

/** Status as of the build, derived from dates (lib/content/dates.ts), never typed in. */
const BUILT_AT = new Date();

/** "Dec 2025 – Jan 2026" plus a status word when not complete. Tabular figures keep dates aligned. */
export function DateLine({ item, className }: { item: Dated; className?: string }) {
  const label = statusLabel(statusAt(item, BUILT_AT));
  return (
    <p className={`tabular text-sm text-dust ${className ?? ""}`}>
      {formatRange(item)}
      {label && <span className="text-corona">{`, ${label.toLowerCase()}`}</span>}
    </p>
  );
}

/** A single date (projects) plus a status word when not complete. */
export function DateStatus({ date, status }: { date: PartialDate; status: Status }) {
  const label = statusLabel(status);
  return (
    <p className="tabular text-sm text-dust">
      {formatPartialDate(date)}
      {label && <span className="text-corona">{`, ${label.toLowerCase()}`}</span>}
    </p>
  );
}

/** Technologies as a real list (§K.6: never a dot-joined string). */
export function TechList({ ids, label }: { ids: readonly string[]; label: string }) {
  if (ids.length === 0) return null;
  return (
    <ul aria-label={label} className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-blue-giant">
      {ids.map((id) => (
        <li key={id}>{skillLabel(id)}</li>
      ))}
    </ul>
  );
}

export function Bullets({ items }: { items: readonly string[] }) {
  if (items.length === 0) return null;
  return (
    <ul className="list-[square] space-y-1.5 pl-5 marker:text-blue-giant">
      {items.map((b) => (
        <li key={b}>{b}</li>
      ))}
    </ul>
  );
}

const linkClass =
  "inline-flex min-h-11 items-center text-corona underline decoration-corona/40 underline-offset-4 transition-colors duration-[var(--duration-micro)] hover:decoration-corona";

/**
 * A text link from `data/profile.ts` links (external ones open in a new tab and say so in their label). `relay`
 * names the Contact relay dish that sends a light pulse when the link is used (§B Scene 9); purely decorative.
 */
export function DataLink({ link, className, relay }: { link: LinkItem; className?: string; relay?: string }) {
  const external = link.external ? { target: "_blank", rel: "noopener noreferrer" } : {};
  return (
    <a
      href={link.href}
      aria-label={link.ariaLabel}
      className={`${linkClass} ${className ?? ""}`}
      data-relay={relay}
      {...external}
    >
      {link.label}
    </a>
  );
}

export const textLinkClass = linkClass;
