import { credits } from "@/data";

/** Credits for third-party assets (§I: every asset is credited on the site), on every page. */
export function SiteFooter({ className }: { className?: string }) {
  return (
    <footer className={`text-sm text-dust ${className ?? ""}`}>
      <h2 className="sr-only">Credits</h2>
      <ul className="space-y-1">
        {credits.map((c) => (
          <li key={c.asset}>
            {c.asset} by {c.author}, {c.licence}.
          </li>
        ))}
      </ul>
    </footer>
  );
}
