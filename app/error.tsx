"use client";


const linkClass = "text-starlight underline decoration-corona underline-offset-4";

/** A rendering error in a page. The quick view does not depend on the 3D view, so it is the way out. */
export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="mx-auto max-w-[40rem] space-y-6 px-4 pt-[20svh]">
      <h1 className="text-3xl font-medium">This page did not load</h1>
      <p className="text-dust">Try again. If it fails again, the quick view has all of the same content.</p>
      <p className="flex flex-wrap items-center gap-x-6 gap-y-2">
        <button type="button" onClick={reset} className={`min-h-11 ${linkClass}`}>
          Try again
        </button>
        <a href="/quick" className={linkClass}>
          Open the quick view
        </a>
      </p>
    </main>
  );
}
