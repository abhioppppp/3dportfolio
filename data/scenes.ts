import type { Scene } from "@/types/content";

/**
 * The nine scenes in journey order (docs/BLUEPRINT.md §B). MVP set per decision T-07.
 * Camera keyframes: Arrival and Education (Phase 2 spike); the rest arrive with their regions in Phase 4.
 * Reduced-motion stills and budgets are added in Phase 4.
 */
export const scenes: Scene[] = [
  {
    id: "arrival",
    order: 1,
    navLabel: "Arrival",
    heading: "Abhinav Anand",
    copy: { enterLabel: "Enter the universe", preparingLabel: "Preparing the universe" },
    scrollLength: 1.5,
    mvp: true,
    content: ["profile", "links", "resume"],
    keyLightClass: "F",
    describeText:
      "A deep star field. At its centre, two thin interlocking rings, one for software engineering and one for AI, turn slowly; where they cross, the light is brightest.",
    // Phase 2 spike framing around the origin; tuned against the Core in Phase 4.
    camera: {
      landscape: { position: [0, 6, 70], target: [0, 0, 0], hFov: 72 },
      portrait: { position: [0, 4, 96], target: [0, 0, 0], hFov: 64 },
      introFrom: { position: [0, 34, 300], target: [0, 0, 0], hFov: 72 },
    },
  },
  {
    id: "origin",
    order: 2,
    navLabel: "About",
    heading: "About",
    copy: {},
    scrollLength: 1.5,
    mvp: false,
    content: ["profile"],
    keyLightClass: "G",
    describeText: "A small home planet with a thin atmosphere, circled by a few markers that each stand for a fact about Abhinav.",
  },
  {
    id: "education",
    order: 3,
    navLabel: "Education",
    heading: "Education",
    copy: {},
    scrollLength: 2,
    mvp: true,
    content: ["education", "certifications"],
    keyLightClass: "A",
    describeText:
      "Two worlds: a solid ringed planet for NIT Trichy, and a planet made of light nodes and links for the online IIT Madras degree, with moons for the completed diplomas.",
    camera: {
      landscape: { position: [262, -6, -396], target: [320, -20, -480], hFov: 70 },
      portrait: { position: [250, -2, -372], target: [320, -20, -480], hFov: 62 },
    },
  },
  {
    id: "experience",
    order: 4,
    navLabel: "Experience",
    heading: "Experience and leadership",
    copy: { leadershipHeading: "Leadership" },
    scrollLength: 3,
    mvp: true,
    // T-18: leadership is shown in this scene's panel in the MVP.
    content: ["experience", "leadership"],
    keyLightClass: "B",
    describeText:
      "Stations along the flight path in the order they happened: an observation station with dashboard panels, a modular lattice of over a hundred modules with four lit, and a hub with docked agent modules. Further ahead, a signal beacon marks an upcoming internship.",
  },
  {
    id: "projects",
    order: 5,
    navLabel: "Projects",
    heading: "Projects",
    copy: { backLabel: "Back to galaxy" },
    scrollLength: 3,
    mvp: true,
    content: ["projects"],
    keyLightClass: "mixed",
    describeText:
      "A spiral galaxy. Each project is a planet on its arms, the most recent nearest the core, each shaped by what the project does.",
  },
  {
    id: "skills",
    order: 6,
    navLabel: "Skills",
    heading: "Skills",
    copy: {},
    scrollLength: 2,
    mvp: true,
    content: ["skills"],
    keyLightClass: "A",
    describeText:
      "Constellations, one per skill category. Two stars are joined when a project or role used both skills; brighter stars were used more often.",
  },
  {
    id: "achievements",
    order: 7,
    navLabel: "Achievements",
    heading: "Achievements and leadership",
    copy: {},
    scrollLength: 2,
    mvp: false,
    content: ["achievements", "certifications", "integrations", "leadership"],
    keyLightClass: "G",
    describeText: "A slowly turning observatory ring lined with flat survey plates, one per achievement or leadership role.",
  },
  {
    id: "beyond",
    order: 8,
    navLabel: "Beyond",
    heading: "Beyond technology",
    copy: {},
    scrollLength: 2,
    mvp: false,
    content: ["interests"],
    keyLightClass: "K",
    describeText:
      "Warm light. Four luminous strings, tuned like a violin's, vibrate across space in front of a curved arc of eighty-eight thin bars of light.",
  },
  {
    id: "contact",
    order: 9,
    navLabel: "Contact",
    heading: "Contact",
    copy: { backToStartLabel: "Back to the start", copyEmailLabel: "Copy email" },
    scrollLength: 1.2,
    mvp: true,
    content: ["links", "resume"],
    keyLightClass: "F",
    describeText: "A slim relay station with four dishes, one for each way to get in touch.",
  },
];
