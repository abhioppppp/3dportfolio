import {
  AchievementBlock,
  CertificationBlock,
  EducationBlock,
  ExperienceBlock,
  InterestBlock,
  LeadershipBlock,
  LeetcodeLine,
  ProjectBlock,
  SkillBlock,
} from "@/components/content/blocks";
import { FeaturedRepos } from "@/components/content/github";
import { DataLink, textLinkClass } from "@/components/content/primitives";
import { CopyEmailButton } from "@/components/ui/CopyEmailButton";
import { EnterButton } from "@/components/ui/EnterButton";
import { FocusButton } from "@/components/ui/FocusButton";
import { SceneJump } from "@/components/ui/SceneJump";
import { links, originMarkers, profile, resume } from "@/data";
import { formatDay } from "@/lib/content/format";
import { focusId, markerId, type FocusKind, type PlateGroup } from "@/lib/content/ids";
import { headingId, journeyScenes } from "@/lib/content/journey";
import { VIOLIN_TUNING } from "@/lib/procedural/instruments";
import { focusTargetById } from "@/lib/world/layout";
import { TBD, type Scene, type SceneId } from "@/types/content";
import type { ReactNode } from "react";
import { DescribeScene, Plate, SceneSection, SECTION_GUTTER } from "./SceneSection";

/**
 * One server component per scene's DOM content (docs/BLUEPRINT.md §O.2). Each renders the content blocks its scene
 * lists in `data/scenes.ts`, from the same blocks Quick View uses.
 *
 * `data-marker` ties a DOM element to a decorative object in the universe (lib/content/ids.ts `markerId`): the region
 * that draws the object highlights both on hover or focus. It is plain markup; the behaviour ships with the region.
 */
type SceneProps = { scene: Scene };

const PROFILE_LINKS = [links.github, links.linkedin, links.leetcode, links.email];
/** Profile links on the Contact plate, keyed by the relay dish that pulses when each is used. */
const RELAY_LINKS = [
  ["linkedin", links.linkedin],
  ["github", links.github],
  ["leetcode", links.leetcode],
] as const;
/** The "Focus" button for a record that has an object in the universe (§F.4), or nothing. */
const focusAction = (kind: FocusKind) =>
  function FocusAction(recordId: string) {
    const target = focusTargetById.get(focusId(kind, recordId));
    return target ? <FocusButton id={target.id} label={target.label} /> : null;
  };

/** Full-width plate rows on phones (§K.6, §L.8): easy to hit with a thumb. */
const primaryButton =
  "inline-flex min-h-11 items-center border border-corona px-5 text-corona transition-colors duration-[var(--duration-micro)] hover:bg-corona hover:text-void max-md:min-h-12 max-md:w-full max-md:justify-center";
/** A row of profile links that becomes a stack of full-width rows on phones. */
const linkRows =
  "flex flex-wrap gap-x-6 max-md:flex-col max-md:divide-y max-md:divide-blue-giant/30 max-md:border-y max-md:border-blue-giant/30";
const linkRow = "max-md:min-h-12 max-md:w-full";

export function ArrivalSection({ scene }: SceneProps) {
  const next = journeyScenes[journeyScenes.findIndex((s) => s.id === scene.id) + 1];
  return (
    <section
      id={scene.id}
      aria-labelledby={headingId(scene.id)}
      className={`${SECTION_GUTTER} flex flex-col gap-10 pb-24 pt-[18svh] sheet:pt-[44svh]`}
      style={{ minHeight: `${scene.scrollLength * 100}svh` }}
    >
      <div className="space-y-6">
        <h1
          id={headingId(scene.id)}
          tabIndex={-1}
          className="w-min text-display font-light uppercase leading-[0.95] tracking-[var(--display-tracking)]"
        >
          {profile.name}
        </h1>
        <p className="max-w-[34ch] text-xl text-starlight sm:text-2xl">{profile.tagline}</p>
      </div>
      <Plate className="space-y-6">
        <p className="max-w-[60ch] text-dust">{profile.bio}</p>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          {next && <EnterButton to={next.id} label={scene.copy.enterLabel ?? "Enter"} className={primaryButton} />}
          <a href={links.resume.href} download aria-label={links.resume.ariaLabel} className={textLinkClass}>
            {links.resume.label}
          </a>
        </div>
        <ul aria-label="Profiles and email" className={linkRows}>
          {PROFILE_LINKS.map((l) => (
            <li key={l.label}>
              <DataLink link={l} className={linkRow} />
            </li>
          ))}
        </ul>
        <DescribeScene scene={scene} />
      </Plate>
    </section>
  );
}

const sceneLabel = (id: SceneId) => journeyScenes.find((s) => s.id === id)?.navLabel ?? id;

/** A row that turns corona while its object in the universe is highlighted (`data-active`, set by the region). */
const markerRow =
  "flex min-h-12 w-full items-center justify-between gap-4 py-2 text-starlight transition-colors duration-[var(--duration-micro)] hover:text-corona data-active:text-corona";

function Arrow() {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4 shrink-0">
      <path d="M3 8h9.5M8.5 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.3" />
    </svg>
  );
}

/** Scene 2 (§B Scene 2): orienting facts, each a marker around the home planet and a link to its scene. */
export function OriginSection({ scene }: SceneProps) {
  return (
    <SceneSection scene={scene}>
      <dl className="grid gap-x-6 gap-y-1 sm:grid-cols-[auto_1fr] sm:gap-y-3">
        <dt className="text-sm text-dust sm:pt-0.5">{scene.copy.focusLabel}</dt>
        <dd className="max-sm:mb-3">{profile.currentFocus}</dd>
        {profile.location !== TBD && (
          <>
            <dt className="text-sm text-dust sm:pt-0.5">{scene.copy.locationLabel}</dt>
            <dd>{profile.location}</dd>
          </>
        )}
      </dl>
      <div className="space-y-3">
        <h3 className="text-lg font-medium text-starlight">{scene.copy.markersHeading}</h3>
        <ul className="divide-y divide-blue-giant/30 border-y border-blue-giant/30">
          {originMarkers.map((m) => (
            <li key={m.id}>
              <SceneJump to={m.targetSceneId} marker={markerId.origin(m.id)} className={markerRow}>
                {/* Named from its content, not aria-label, so the visible words stay in the name (WCAG 2.5.3). */}
                <span>
                  {m.label}
                  <span className="sr-only">, in {sceneLabel(m.targetSceneId)}</span>
                </span>
                <span aria-hidden="true" className="flex items-center gap-2 text-sm text-dust">
                  {sceneLabel(m.targetSceneId)}
                  <Arrow />
                </span>
              </SceneJump>
            </li>
          ))}
        </ul>
      </div>
    </SceneSection>
  );
}

export function EducationSection({ scene }: SceneProps) {
  return (
    <SceneSection scene={scene}>
      <EducationBlock surface="universe" level={3} action={focusAction("education")} />
      <div className="space-y-4">
        <h3 className="text-lg font-medium text-starlight">Certifications</h3>
        <CertificationBlock surface="universe" />
      </div>
    </SceneSection>
  );
}

export function ExperienceSection({ scene }: SceneProps) {
  return (
    <SceneSection scene={scene}>
      <ExperienceBlock surface="universe" level={3} action={focusAction("experience")} />
      <div className="space-y-6 border-t border-blue-giant/30 pt-8">
        <h3 className="text-xl font-medium text-starlight">{scene.copy.leadershipHeading ?? "Leadership"}</h3>
        <LeadershipBlock surface="universe" level={4} />
      </div>
    </SceneSection>
  );
}

export function ProjectsSection({ scene }: SceneProps) {
  return (
    <SceneSection scene={scene}>
      <ProjectBlock surface="universe" level={3} action={focusAction("project")} />
    </SceneSection>
  );
}

export function SkillsSection({ scene }: SceneProps) {
  return (
    <SceneSection scene={scene}>
      <SkillBlock level={3} />
    </SceneSection>
  );
}

/** A block of the Achievements panel tied to one group of plates on the observatory ring. */
function PlateBlock({ group, heading, children }: { group: PlateGroup; heading?: string; children: ReactNode }) {
  return (
    <div
      data-marker={markerId.plates(group)}
      className="-ml-4 space-y-3 border-l border-transparent pl-4 transition-colors duration-[var(--duration-micro)] data-active:border-corona"
    >
      <h3 className="text-lg font-medium text-starlight">{heading}</h3>
      {children}
    </div>
  );
}

/**
 * Scene 7 (§B Scene 7): service and LeetCode here; academic results and leadership are listed in their own scenes
 * (owner, 2026-12-10), so their blocks point there. The ring shows plates for all four groups.
 */
export function AchievementsSection({ scene }: SceneProps) {
  const pointer = (to: SceneId, note?: string) => (
    <p>
      {note}{" "}
      <SceneJump to={to} className={textLinkClass}>
        Go to {sceneLabel(to)}
      </SceneJump>
    </p>
  );
  return (
    <SceneSection scene={scene}>
      <PlateBlock group="service" heading={scene.copy.serviceHeading}>
        <AchievementBlock surface="universe" />
      </PlateBlock>
      <PlateBlock group="competitive" heading={scene.copy.competitiveHeading}>
        <LeetcodeLine />
      </PlateBlock>
      <FeaturedRepos level={3} />
      <PlateBlock group="academic" heading={scene.copy.academicHeading}>
        {pointer("education", scene.copy.academicNote)}
      </PlateBlock>
      <PlateBlock group="leadership" heading={scene.copy.leadershipHeading}>
        {pointer("experience", scene.copy.leadershipNote)}
      </PlateBlock>
    </SceneSection>
  );
}

/**
 * Scene 8 (§B Scene 8): the interests, and four buttons that pluck the strings in the universe. The buttons exist only
 * while the 3D view runs (`data-needs-3d`); the Beyond region gives them their action (`data-pluck`).
 */
export function BeyondSection({ scene }: SceneProps) {
  const labelId = `${scene.id}-pluck-label`;
  return (
    <SceneSection scene={scene}>
      <InterestBlock surface="universe" />
      <div role="group" aria-labelledby={labelId} data-needs-3d className="space-y-2">
        <p id={labelId} className="text-sm text-dust">
          {scene.copy.pluckLabel}
        </p>
        <div className="flex flex-wrap gap-2">
          {VIOLIN_TUNING.map((t) => (
            <button
              key={t.id}
              type="button"
              data-pluck={t.id}
              data-marker={markerId.string(t.id)}
              aria-label={`Pluck the ${t.note} string`}
              className="inline-flex min-h-11 min-w-11 items-center justify-center border border-blue-giant/50 px-3 text-starlight transition-colors duration-[var(--duration-micro)] hover:border-corona hover:text-corona data-active:border-corona data-active:text-corona"
            >
              {t.note}
            </button>
          ))}
        </div>
      </div>
    </SceneSection>
  );
}

export function ContactSection({ scene }: SceneProps) {
  const first = journeyScenes[0]!;
  const resumeFile = resume.downloads[0];
  return (
    <SceneSection scene={scene}>
      <div className="space-y-3">
        <p className="text-dust">Email is the quickest way to reach me.</p>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <a href={links.email.href} className={`${textLinkClass} text-lg`} data-relay="email">
            {profile.email}
          </a>
          <CopyEmailButton
            relay="email"
            email={profile.email}
            label={scene.copy.copyEmailLabel ?? "Copy email"}
            className="min-h-11 text-sm text-starlight underline decoration-blue-giant underline-offset-4 hover:decoration-corona"
          />
        </div>
      </div>
      <ul aria-label="Profiles" className={linkRows}>
        {RELAY_LINKS.map(([id, l]) => (
          <li key={id}>
            <DataLink link={l} relay={id} className={linkRow} />
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <a href={links.resume.href} download aria-label={links.resume.ariaLabel} className={primaryButton}>
          {links.resume.label}
        </a>
        {resumeFile && (
          <span className="tabular text-sm text-dust">1 page, PDF, updated {formatDay(resumeFile.updatedAt)}</span>
        )}
      </div>
      <SceneJump to={first.id} className={textLinkClass}>
        {scene.copy.backToStartLabel ?? "Back to the start"}
      </SceneJump>
    </SceneSection>
  );
}

/** Scene id → its section component. */
export const SECTION_BY_SCENE: Record<SceneId, (props: SceneProps) => React.JSX.Element> = {
  arrival: ArrivalSection,
  origin: OriginSection,
  education: EducationSection,
  experience: ExperienceSection,
  projects: ProjectsSection,
  skills: SkillsSection,
  achievements: AchievementsSection,
  beyond: BeyondSection,
  contact: ContactSection,
};
