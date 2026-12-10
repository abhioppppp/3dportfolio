import { CanvasHost } from "@/components/canvas/CanvasHost";
import { MAIN_ID, QUICK_VIEW_LINK, SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SECTION_BY_SCENE } from "@/components/sections/scenes";
import { SECTION_GUTTER } from "@/components/sections/SceneSection";
import { FocusLayer, type FocusItem } from "@/components/ui/FocusLayer";
import { JourneyNav } from "@/components/ui/JourneyNav";
import { MotionSync } from "@/components/ui/MotionSync";
import { ScrollIslands } from "@/components/ui/ScrollIslands";
import { SettingsMenu } from "@/components/ui/SettingsMenu";
import { SoundIsland } from "@/components/ui/SoundIsland";
import { JOURNEY_ID } from "@/lib/animation/journey";
import { journeyScenes } from "@/lib/content/journey";
import { buildPersonJsonLd, jsonLdScript, knownSiteUrl } from "@/lib/seo";
import { focusTargets } from "@/lib/world/layout";
import type { SceneId } from "@/types/content";

/**
 * Re-render daily so GitHub details (§H.3) and date-derived statuses stay current without a redeploy. Must equal
 * GITHUB_REVALIDATE_SECONDS (lib/integrations/github/server.ts); Next needs a literal here.
 */
export const revalidate = 86400;

const personJsonLd = jsonLdScript(buildPersonJsonLd(knownSiteUrl()));
const navScenes = journeyScenes.map((s) => ({ id: s.id, label: s.navLabel }));
// Only what the focus bar needs crosses to the client: ids, labels, scenes.
const focusItems: FocusItem[] = focusTargets.map((t) => ({ id: t.id, label: t.label, sceneId: t.sceneId }));
const backLabels: Partial<Record<SceneId, string>> = Object.fromEntries(
  journeyScenes.filter((s) => s.copy.backLabel).map((s) => [s.id, s.copy.backLabel]),
);

/**
 * The universe (§B.0): one semantic section per scene in journey order, over the persistent canvas. Every
 * sentence here is real DOM, so the page reads, searches and navigates without the 3D view.
 */
export default function HomePage() {
  return (
    <>
      <MotionSync />
      <SiteHeader alternate={QUICK_VIEW_LINK}>
        <div className="flex items-center">
          <SoundIsland />
          <SettingsMenu />
        </div>
      </SiteHeader>
      <JourneyNav scenes={navScenes} />
      <CanvasHost />
      <FocusLayer items={focusItems} backLabels={backLabels} />
      <ScrollIslands />
      {/* `id` is the skip-link target; the journey trigger wraps the same element. */}
      <main id={MAIN_ID} tabIndex={-1} className="outline-none">
        <div id={JOURNEY_ID}>
          {journeyScenes.map((scene) => {
            const Section = SECTION_BY_SCENE[scene.id];
            return Section ? <Section key={scene.id} scene={scene} /> : null;
          })}
        </div>
      </main>
      <SiteFooter className={`${SECTION_GUTTER} pb-28 pt-8 lg:pb-10`} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: personJsonLd }} />
    </>
  );
}
