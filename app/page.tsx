import { profile, scenes } from "@/data";

/**
 * Phase 1 placeholder: proves the data → server render → tokens pipeline.
 * The real semantic sections replace this in Phase 3; the 3D layer arrives in Phase 2.
 */
export default function HomePage() {
  const mvpScenes = scenes.filter((s) => s.mvp);

  return (
    <main className="mx-auto flex min-h-svh max-w-5xl flex-col justify-center gap-8 px-6 py-24">
      <h1 className="text-display font-light uppercase leading-none tracking-[var(--display-tracking)]">
        {profile.name}
      </h1>
      <p className="max-w-[68ch] text-lg text-dust">{profile.tagline}</p>
      <nav aria-label="Sections in progress">
        <ol className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-blue-giant">
          {mvpScenes.map((scene) => (
            <li key={scene.id}>{scene.navLabel}</li>
          ))}
        </ol>
      </nav>
    </main>
  );
}
