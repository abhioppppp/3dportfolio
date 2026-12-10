import type { Scene } from "@/types/content";

/**
 * The nine scenes in journey order (docs/BLUEPRINT.md §B). MVP set per decision T-07.
 * Camera keyframes are composed around the region anchors in config/world.ts: the hero object sits right of centre
 * in landscape, clear of the plate (§K.4), and in the upper part of the screen in portrait (§L.4). Under reduced
 * motion each scene's main pose is its still composition (§M.5).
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
    camera: {
      landscape: { position: [-10, 9, 66], target: [-20.6, 0, 0.1], hFov: 72 },
      // Tilted down so the Core sits in the top quarter, above the title (§L.8: title below the Core).
      portrait: { position: [0, -8.7, 95.3], target: [0, -34.3, 4.9], hFov: 64 },
      introFrom: { position: [0, 40, 300], target: [-91.3, 0, 14.2], hFov: 72 },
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
    copy: { backLabel: "Back to education" },
    scrollLength: 2,
    mvp: true,
    content: ["education", "certifications"],
    keyLightClass: "A",
    describeText:
      "Two worlds: a solid ringed planet for NIT Trichy, and a planet made of light nodes and links for the online IIT Madras degree, with moons for the completed diplomas.",
    camera: {
      landscape: { position: [114.3, 30, -285.7], target: [204.5, -25.6, -539.9], hFov: 70 },
      portrait: { position: [202.1, 57.4, -327.1], target: [304.8, -59.8, -481.3], hFov: 62 },
    },
  },
  {
    id: "experience",
    order: 4,
    navLabel: "Experience",
    heading: "Experience and leadership",
    copy: { leadershipHeading: "Leadership", backLabel: "Back to the stations" },
    scrollLength: 3,
    mvp: true,
    // T-18: leadership is shown in this scene's panel in the MVP.
    content: ["experience", "leadership"],
    keyLightClass: "B",
    describeText:
      "Stations along the flight path in the order they happened: an observation station with dashboard panels, a modular lattice of over a hundred modules with four lit, and a hub with docked agent modules. Further ahead, a signal beacon marks an upcoming internship.",
    // Looks down the station line toward the future: the two older stations, then the hub and the beacon.
    camera: {
      landscape: { position: [571.2, 12.7, -752.2], target: [599.5, -48.7, -978.9], hFov: 68 },
      portrait: { position: [670.3, -12.9, -760.2], target: [695.3, -79.7, -956.4], hFov: 62 },
      waypoints: [
        {
          landscape: { position: [730.1, 133, -898.4], target: [754.2, -35.7, -1067.1], hFov: 68 },
          portrait: { position: [836.1, 85.3, -907], target: [854.9, -57.7, -1027.5], hFov: 62 },
        },
      ],
    },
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
    // Establishing view above the galactic plane, then lower over the inner arms. Focus dives to each planet.
    camera: {
      landscape: { position: [1057.2, 136.8, -1406.6], target: [1150.7, -113.9, -1668.9], hFov: 72 },
      portrait: { position: [1177.8, 66.4, -1426.4], target: [1281.5, -150.1, -1575.2], hFov: 64 },
      waypoints: [
        {
          landscape: { position: [697.1, 642.5, -1259.8], target: [882.3, -117, -1760], hFov: 72 },
          portrait: { position: [1107.9, 437.1, -1175.6], target: [1251.1, -178.8, -1512.2], hFov: 64 },
        },
      ],
    },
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
    camera: {
      landscape: { position: [1593.7, 7.2, -2000.9], target: [1688.6, 27.5, -2167.7], hFov: 70 },
      portrait: { position: [1657, 22, -2004], target: [1761.3, 4, -2122], hFov: 62 },
    },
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
    camera: {
      landscape: { position: [2010.5, 36.1, -2462.6], target: [2068.4, 10.9, -2584.3], hFov: 66 },
      portrait: { position: [2059.6, 42.2, -2486], target: [2114.8, -3.9, -2553.5], hFov: 60 },
    },
  },
];
