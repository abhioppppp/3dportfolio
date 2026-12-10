/**
 * Content schema. Every piece of site content lives in `data/*` and conforms to these types.
 * See docs/BLUEPRINT.md §O.3. Provenance rules: docs/BLUEPRINT.md §C.3.
 */

/** Placeholder for a value the owner has not supplied yet. Launch is blocked while a required field is TBD. */
export const TBD = "TBD" as const;
export type Tbd = typeof TBD;

/**
 * Where a fact was verified.
 * 1P / 2P: off-campus resumes. TnP: on-campus placement resume (provenance only, never published).
 * SUM: the owner's written summary. user: the owner's explicit answers (approval of 2026-12-09).
 */
export type SourceTag = "1P" | "2P" | "TnP" | "SUM" | "user";

/** "upcoming" = confirmed but not started (e.g. an accepted internship offer). */
export type Status = "complete" | "in-progress" | "upcoming";

/** "YYYY" or "YYYY-MM". */
export type PartialDate = string;

/** Which surfaces show a record. "universe" = the 3D route `/`, "quick" = Quick View `/quick`. */
export type Surface = "universe" | "quick";

export interface Sourced {
  sources: SourceTag[];
}

export interface Dated {
  start: PartialDate | Tbd;
  /** null = ongoing ("Present"). */
  end: PartialDate | null;
  /** True when `end` is an expected date, e.g. a graduation year. */
  endExpected?: boolean;
  /** Shown instead of the date range when the exact months are not known yet, e.g. "Summer 2027". */
  periodLabel?: string;
  status: Status;
}

export interface Profile extends Sourced {
  /** Rendered in capitals with CSS (`uppercase`), never typed in capitals, so screen readers say the name. */
  name: string;
  tagline: string;
  /** Bio composed only of verified facts; `bioApproved` records the owner's sign-off. */
  bio: string;
  bioApproved: boolean;
  currentFocus: string;
  location: string | Tbd;
  email: string;
}

export interface LinkItem {
  label: string;
  href: string | Tbd;
  ariaLabel: string;
  external: boolean;
}

export type LinkId = "github" | "linkedin" | "leetcode" | "email" | "quickView" | "resume";
export type Links = Record<LinkId, LinkItem>;

export interface EducationMilestone {
  id: string;
  label: string;
  status: Status;
}

export interface Education extends Sourced, Dated {
  id: string;
  institution: string;
  shortName: string;
  programme: string;
  mode: "campus" | "online";
  grade?: string;
  /** Date the grade was last true (it changes each semester). */
  gradeAsOf?: PartialDate;
  minors: { label: string; sources: SourceTag[] }[];
  milestones: EducationMilestone[];
  notes: string[];
  surfaces: Surface[];
}

export interface Schooling extends Sourced {
  id: string;
  level: string;
  board: string;
  year: string;
  score: string;
  /** Decision T-23: Quick View only, without school names. */
  surfaces: Surface[];
}

export interface Certification extends Sourced {
  id: string;
  title: string;
  platform?: string;
  issuer?: string;
  score: string;
  distinction?: string;
  surfaces: Surface[];
}

export type VisualArchetype =
  | "observation-station"
  | "modular-lattice"
  | "agent-hub"
  | "beacon"
  | "router-world"
  | "binary-system"
  | "gas-giant"
  | "convergent-tracks"
  | "trading-post"
  | "terrain-world";

/** 3D presentation parameters; content never lives here. Read by the scene regions (components/canvas/regions). */
export interface Visual {
  archetype: VisualArchetype;
  seed: number;
  /** Muted surface colours, dark → light ("#rrggbb"). Colour is carried mainly by the atmosphere rim (§K.5). */
  palette?: [string, string, string];
  /** Atmosphere rim colour ("#rrggbb"), usually a stellar-scale tone. */
  atmosphere?: string;
  params: Record<string, number>;
}

export interface Experience extends Sourced, Dated {
  id: string;
  org: string;
  shortOrg: string;
  role: string;
  bullets: string[];
  /** Skill ids (data/skills.ts). */
  tech: string[];
  relatedIds: string[];
  visual: Visual;
  surfaces: Surface[];
}

export interface Leadership extends Sourced, Dated {
  id: string;
  role: string;
  organisation: string;
  summary: string;
  /** Decision T-18: shown in the MVP (Experience scene panel + Quick View) and in Scene 7. */
  surfaces: Surface[];
}

export interface ProjectLinks {
  repo?: string;
  demo?: string;
  caseStudy?: string;
}

export interface Project extends Sourced {
  id: string;
  title: string;
  subtitle?: string;
  /** "YYYY-MM" */
  date: PartialDate;
  status: Status;
  /** Only when a source states it. */
  role?: string;
  summary: string;
  bullets: string[];
  /** Skill ids (data/skills.ts). */
  tech: string[];
  links: ProjectLinks;
  /** Set when code, demos or screenshots must not be published (e.g. internship work). */
  publicArtifacts: "allowed" | "none";
  featured: boolean;
  /** Galaxy placement order: 1 = nearest the core (most recent). */
  order: number;
  relatedIds: string[];
  visual: Visual;
  surfaces: Surface[];
}

export type SkillCategoryId =
  | "languages"
  | "frontend"
  | "backend"
  | "databases"
  | "ai-ml"
  | "data"
  | "tools-infra";

export interface SkillCategory {
  id: SkillCategoryId;
  label: string;
  order: number;
}

/** Usage counts and constellation links are derived from projects/experience, never typed in. */
export interface Skill extends Sourced {
  id: string;
  label: string;
  categoryId: SkillCategoryId;
  aliases: string[];
}

export interface Achievement extends Sourced {
  id: string;
  title: string;
  detail?: string;
  kind: "academic" | "service" | "competitive";
  surfaces: Surface[];
}

export interface Interest extends Sourced {
  id: string;
  label: string;
  description: string;
  surfaces: Surface[];
}

/**
 * Scene 2, Origin (docs/BLUEPRINT.md §B Scene 2): an orienting fact, shown as a marker circling the home planet and as
 * a link to the scene that tells the full story.
 */
export interface OriginMarker extends Sourced {
  id: string;
  label: string;
  targetSceneId: SceneId;
}

export interface GithubIntegration {
  username: string;
  profileUrl: string;
  /** "owner/repo". Chosen by the owner (decision T-15). */
  featuredRepos: string[];
  fields: ("description" | "language" | "topics" | "updatedAt" | "homepage" | "stars")[];
  showStars: boolean;
}

export interface LeetcodeIntegration {
  username: string;
  profileUrl: string;
  solved: number;
  /** "YYYY-MM-DD" */
  asOf: string;
  byDifficulty?: { easy: number; medium: number; hard: number };
  contest?: { rating: number; attended: number };
  badges?: string[];
}

export interface Integrations {
  github: GithubIntegration;
  leetcode: LeetcodeIntegration;
}

export type SceneId =
  | "arrival"
  | "origin"
  | "education"
  | "experience"
  | "projects"
  | "skills"
  | "achievements"
  | "beyond"
  | "contact";

export type ContentKey =
  | "profile"
  | "links"
  | "education"
  | "certifications"
  | "experience"
  | "leadership"
  | "projects"
  | "skills"
  | "achievements"
  | "interests"
  | "integrations"
  | "resume";

export type StellarClass = "O" | "B" | "A" | "F" | "G" | "K" | "M";

/** World-space point, in scene units. */
export type Vec3 = readonly [x: number, y: number, z: number];

/** A camera keyframe (docs/BLUEPRINT.md §G.1, §L.4). */
export interface CameraPose {
  position: Vec3;
  /** The point the camera looks at. */
  target: Vec3;
  /** Horizontal field of view in degrees; the vertical FOV is derived from the viewport aspect. */
  hFov: number;
}

/** One camera keyframe in both orientations. */
export interface CameraStop {
  /** Used when the viewport is wide (width ÷ height ≥ 1). */
  landscape: CameraPose;
  /** Used when the viewport is tall (width ÷ height ≤ 0.6); in-between aspects interpolate. */
  portrait: CameraPose;
}

export interface SceneCamera extends CameraStop {
  /** First scene only: where the opening push-in starts (§G.3). */
  introFrom?: CameraPose;
  /**
   * Last scene only: the overview the camera pulls back to over the last stretch of scroll, where the route through
   * every scene lights up (the route-reveal ending, §A "the ending pays off the journey", §F.2).
   */
  outro?: CameraStop;
  /**
   * Further keyframes inside the same scene, visited in order as its section scrolls by (e.g. tracking along the
   * Experience stations). The section's scroll range is split evenly between the main pose and its waypoints.
   */
  waypoints?: CameraStop[];
}

export interface Scene {
  id: SceneId;
  order: number;
  navLabel: string;
  heading: string;
  copy: Record<string, string>;
  /** Section height in viewport heights (drives scroll length). */
  scrollLength: number;
  mvp: boolean;
  /** Content blocks the scene's DOM panel renders, in order. */
  content: ContentKey[];
  keyLightClass: StellarClass | "mixed";
  /** Short text description of the visual, for the "Describe this scene" disclosure. */
  describeText: string;
  /**
   * Camera keyframes. A scene without one is skipped by the camera path (it holds the previous pose). Under reduced
   * motion the main pose is the scene's still composition (§M.5).
   */
  camera?: SceneCamera;
}

export interface Seo {
  siteUrl: string | Tbd;
  title: string;
  quickTitle: string;
  description: string;
  ogImageAlt: string;
  jsonLd: { sameAs: string[]; alumniOf: string[] };
}

export interface ResumeDownload {
  label: string;
  href: string;
  variant: "1-page" | "2-page";
  updatedAt: string;
}

export interface ResumeData {
  /** Empty until the owner supplies a PDF without the phone number (decision T-05). */
  downloads: ResumeDownload[];
}

export interface AudioSettings {
  defaultEnabled: boolean;
}

export interface Credit {
  asset: string;
  author: string;
  sourceUrl: string;
  licence: string;
}
