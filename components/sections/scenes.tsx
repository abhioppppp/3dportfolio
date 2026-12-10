import {
  CertificationBlock,
  EducationBlock,
  ExperienceBlock,
  LeadershipBlock,
  ProjectBlock,
  SkillBlock,
} from "@/components/content/blocks";
import { DataLink, textLinkClass } from "@/components/content/primitives";
import { CopyEmailButton } from "@/components/ui/CopyEmailButton";
import { EnterButton } from "@/components/ui/EnterButton";
import { FocusButton } from "@/components/ui/FocusButton";
import { SceneJump } from "@/components/ui/SceneJump";
import { links, profile, resume } from "@/data";
import { formatDay } from "@/lib/content/format";
import { focusId, type FocusKind } from "@/lib/content/ids";
import { headingId, journeyScenes } from "@/lib/content/journey";
import { focusTargetById } from "@/lib/world/layout";
import type { Scene } from "@/types/content";
import { DescribeScene, Plate, SceneSection, SECTION_GUTTER } from "./SceneSection";

/**
 * One server component per MVP scene's DOM content (docs/BLUEPRINT.md §O.2). Each renders the content blocks its
 * scene lists in `data/scenes.ts`, from the same blocks Quick View uses.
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
          className="text-display font-light uppercase leading-[0.95] tracking-[var(--display-tracking)]"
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

/** Scene id → its section component. Scenes without one (stretch, Phase 7) are not rendered yet. */
export const SECTION_BY_SCENE: Partial<Record<Scene["id"], (props: SceneProps) => React.JSX.Element>> = {
  arrival: ArrivalSection,
  education: EducationSection,
  experience: ExperienceSection,
  projects: ProjectsSection,
  skills: SkillsSection,
  contact: ContactSection,
};
