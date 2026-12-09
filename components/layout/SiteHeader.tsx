import type { ReactNode } from "react";
import { links } from "@/data";

export const MAIN_ID = "content";

const barLink =
  "inline-flex min-h-11 items-center px-2 text-sm text-starlight underline decoration-blue-giant underline-offset-4 hover:decoration-corona";

/**
 * The HUD bar (§G.6, §M.4). Its first focusable element is the other view of the site ("Quick view" on `/`,
 * "3D view" on `/quick`), which doubles as a skip link; the second is "Skip to content", hidden until focused.
 */
export function SiteHeader({
  alternate,
  children,
}: {
  alternate: { href: string; label: string; ariaLabel: string };
  children?: ReactNode;
}) {
  return (
    <header
      data-print="hide"
      className="fixed inset-x-0 top-0 z-30 flex h-14 items-center justify-between gap-4 border-b border-blue-giant/30 bg-void px-2 sm:px-4"
    >
      <div className="flex items-center gap-2">
        <a href={alternate.href} aria-label={alternate.ariaLabel} className={barLink}>
          {alternate.label}
        </a>
        <a
          href={`#${MAIN_ID}`}
          className={`${barLink} sr-only focus-visible:not-sr-only focus-visible:bg-void`}
        >
          Skip to content
        </a>
      </div>
      {children}
    </header>
  );
}

export const QUICK_VIEW_LINK = {
  href: links.quickView.href,
  label: links.quickView.label,
  ariaLabel: links.quickView.ariaLabel,
};

export const FULL_VIEW_LINK = {
  href: "/",
  label: "3D view",
  ariaLabel: "3D view: the explorable version of this site",
};
