import type { Metadata } from "next";
import type { ReactNode } from "react";
import {
  AchievementBlock,
  CertificationBlock,
  EducationBlock,
  ExperienceBlock,
  InterestBlock,
  LeadershipBlock,
  LeetcodeLine,
  ProjectBlock,
  SchoolingBlock,
  SkillBlock,
} from "@/components/content/blocks";
import { FeaturedRepos } from "@/components/content/github";
import { DataLink, textLinkClass } from "@/components/content/primitives";
import { FULL_VIEW_LINK, MAIN_ID, SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { CopyEmailButton } from "@/components/ui/CopyEmailButton";
import { links, profile, seo } from "@/data";
import { knownSiteUrl } from "@/lib/seo";
import { TBD } from "@/types/content";

/**
 * Quick View (§M.1, T-08): every fact on one plain, printable page. No three.js, GSAP or Lenis is imported here or
 * by anything it renders, so it is the fast, robust path for recruiters, slow devices and screen readers.
 */
export const metadata: Metadata = {
  title: seo.quickTitle,
  description: seo.description,
  // Canonical to the home page once the domain is known (T-08, T-25).
  ...(knownSiteUrl() ? { alternates: { canonical: "/" } } : {}),
};

/**
 * Re-render daily so GitHub details (§H.3) and date-derived statuses stay current without a redeploy. Must equal
 * GITHUB_REVALIDATE_SECONDS (lib/integrations/github/server.ts); Next needs a literal here.
 */
export const revalidate = 86400;

const PROFILE_LINKS = [links.github, links.linkedin, links.leetcode];

function QuickSection({ id, heading, children }: { id: string; heading: string; children: ReactNode }) {
  return (
    <section aria-labelledby={`${id}-heading`} className="space-y-6 border-t border-blue-giant/30 pt-10 print:pt-4">
      <h2 id={`${id}-heading`} className="text-2xl font-medium text-starlight">
        {heading}
      </h2>
      {children}
    </section>
  );
}

export default function QuickViewPage() {
  return (
    <>
      <SiteHeader alternate={FULL_VIEW_LINK}>
        <a
          href={links.resume.href}
          download
          aria-label={links.resume.ariaLabel}
          className="inline-flex min-h-11 items-center border border-corona px-4 text-sm text-corona hover:bg-corona hover:text-void"
        >
          {links.resume.label}
        </a>
      </SiteHeader>
      <main
        id={MAIN_ID}
        tabIndex={-1}
        className="mx-auto max-w-[46rem] space-y-12 px-4 pb-16 pt-24 outline-none sm:px-6 print:max-w-none print:p-0"
      >
        <div className="space-y-5">
          <h1 className="text-5xl font-light uppercase leading-none tracking-[var(--display-tracking)] sm:text-6xl">
            {profile.name}
          </h1>
          <p className="text-xl text-starlight">{profile.tagline}</p>
          <p className="max-w-[62ch] text-dust">{profile.bio}</p>
          {profile.location !== TBD && <p className="text-sm text-dust">{profile.location}</p>}
          <ul aria-label="Profiles" className="flex flex-wrap gap-x-6">
            {PROFILE_LINKS.map((l) => (
              <li key={l.label}>
                <DataLink link={l} />
              </li>
            ))}
          </ul>
        </div>

        <QuickSection id="experience" heading="Experience">
          <ExperienceBlock surface="quick" level={3} />
        </QuickSection>

        <QuickSection id="projects" heading="Projects">
          <ProjectBlock surface="quick" level={3} />
          <FeaturedRepos level={3} />
        </QuickSection>

        <QuickSection id="skills" heading="Skills">
          <SkillBlock level={3} />
        </QuickSection>

        <QuickSection id="education" heading="Education">
          <EducationBlock surface="quick" level={3} />
          <h3 className="text-lg font-medium text-starlight">School</h3>
          <SchoolingBlock />
          <h3 className="text-lg font-medium text-starlight">Certifications</h3>
          <CertificationBlock surface="quick" />
        </QuickSection>

        <QuickSection id="leadership" heading="Leadership and achievements">
          <LeadershipBlock surface="quick" level={3} />
          <h3 className="text-lg font-medium text-starlight">Achievements</h3>
          <AchievementBlock surface="quick" />
          <LeetcodeLine />
        </QuickSection>

        <QuickSection id="interests" heading="Beyond technology">
          <InterestBlock surface="quick" />
        </QuickSection>

        <QuickSection id="contact" heading="Contact">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <a href={links.email.href} className={`${textLinkClass} text-lg`}>
              {profile.email}
            </a>
            <CopyEmailButton
              email={profile.email}
              label="Copy email"
              className="min-h-11 text-sm text-starlight underline decoration-blue-giant underline-offset-4 hover:decoration-corona print:hidden"
            />
          </div>
        </QuickSection>
      </main>
      <SiteFooter className="mx-auto max-w-[46rem] px-4 pb-10 sm:px-6" />
    </>
  );
}
