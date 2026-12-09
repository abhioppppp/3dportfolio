import { links } from "@/data";

const linkClass = "text-starlight underline decoration-corona underline-offset-4";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-[40rem] space-y-6 px-4 pt-[20svh]">
      <h1 className="text-3xl font-medium">This page does not exist</h1>
      <p className="text-dust">The address may be mistyped, or the page has moved.</p>
      <p className="flex flex-wrap gap-x-6">
        {/* A plain link on purpose: the root not-found ships with every page, and next/link alone costs 3 KB there. */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a href="/" className={linkClass}>
          Go to the home page
        </a>
        <a href={links.quickView.href} className={linkClass}>
          Open the quick view
        </a>
      </p>
    </main>
  );
}
