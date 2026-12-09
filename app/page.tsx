import { CanvasHost } from "@/components/canvas/CanvasHost";
import { ScrollIslands } from "@/components/ui/ScrollIslands";
import { profile, scenes } from "@/data";
import { JOURNEY_ID } from "@/lib/animation/journey";

/**
 * Phase 2 spike page: the persistent canvas behind two journey sections (the scenes that have camera keyframes).
 * The real semantic sections, navigation and Quick View replace this in Phase 3.
 */
export default function HomePage() {
  const mvpScenes = scenes.filter((s) => s.mvp);
  const onPath = scenes.filter((s) => s.camera).sort((a, b) => a.order - b.order);

  return (
    <>
      <CanvasHost />
      <ScrollIslands />
      <main id={JOURNEY_ID}>
        {onPath.map((scene, i) => (
          <section
            key={scene.id}
            id={scene.id}
            aria-labelledby={`${scene.id}-heading`}
            className="mx-auto flex max-w-5xl flex-col justify-start gap-8 px-6 pt-[18svh]"
            style={{ minHeight: `${scene.scrollLength * 100}svh` }}
          >
            {i === 0 ? (
              <>
                <h1
                  id={`${scene.id}-heading`}
                  className="text-display font-light uppercase leading-none tracking-[var(--display-tracking)]"
                >
                  {profile.name}
                </h1>
                <p className="max-w-[68ch] text-lg text-dust">{profile.tagline}</p>
                <nav aria-label="Sections in progress">
                  <ol className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-blue-giant">
                    {mvpScenes.map((s) => (
                      <li key={s.id}>{s.navLabel}</li>
                    ))}
                  </ol>
                </nav>
              </>
            ) : (
              <>
                <h2 id={`${scene.id}-heading`} className="text-3xl font-medium">
                  {scene.heading}
                </h2>
                <p className="max-w-[68ch] text-dust">{scene.describeText}</p>
              </>
            )}
          </section>
        ))}
      </main>
    </>
  );
}
