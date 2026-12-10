import type { ReactNode } from "react";
import { builtRegions, headingId } from "@/lib/content/journey";
import type { Scene } from "@/types/content";

/** Left gutter that keeps text clear of the desktop route map; plates sit opposite the scene's hero object (§K.4). */
export const SECTION_GUTTER = "px-4 sm:px-6 lg:pl-60 lg:pr-10";

/**
 * Annotation plate (§K.6): solid void scrim at 82 %, square corners, a 1 px edge on the side facing its object: the
 * right in landscape, the top when it is a portrait sheet with the object above (§L.4).
 * `data-ui`: presses on a plate belong to the page, never to an object in the 3D view behind it (§F.4).
 * `data-plate`: hidden around the focused record in portrait focus mode (globals.css).
 */
export function Plate({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      data-ui
      data-plate
      className={`max-w-[42rem] border-r border-blue-giant bg-void/82 px-5 py-7 sm:px-8 sheet:border-r-0 sheet:border-t ${className ?? ""}`}
    >
      {children}
    </div>
  );
}

/** The "Describe this scene" disclosure, only once the scene's region exists. */
export function DescribeScene({ scene }: { scene: Scene }) {
  if (!builtRegions.has(scene.id)) return null;
  return (
    <details className="mt-8 text-sm text-dust">
      <summary className="flex min-h-11 cursor-pointer items-center text-starlight">Describe this scene</summary>
      <p className="max-w-[60ch]">{scene.describeText}</p>
    </details>
  );
}

/**
 * One scene's semantic section (§B.0, §M.4): its height comes from `scrollLength` (the camera's pacing), its `h2`
 * is the focus target for navigation, and its content sits on a plate. In portrait the section opens with a window
 * onto the scene: the camera reaches the keyframe as the section's top meets the viewport's, with the hero in the
 * upper 55 % and the plate rising from the sheet line below it (§L.4, SHEET in config/world.ts).
 */
export function SceneSection({ scene, children }: { scene: Scene; children: ReactNode }) {
  return (
    <section
      id={scene.id}
      aria-labelledby={headingId(scene.id)}
      className={`${SECTION_GUTTER} pb-24 pt-[16svh] sheet:pt-[55svh]`}
      style={{ minHeight: `${scene.scrollLength * 100}svh` }}
    >
      <Plate>
        <h2 id={headingId(scene.id)} tabIndex={-1} className="mb-8 text-3xl font-medium text-starlight">
          {scene.heading}
        </h2>
        <div className="space-y-10">{children}</div>
        <DescribeScene scene={scene} />
      </Plate>
    </section>
  );
}
