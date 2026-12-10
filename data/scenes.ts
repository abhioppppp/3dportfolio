import type { Scene } from "@/types/content";

/**
 * The nine scenes in journey order (docs/BLUEPRINT.md §B). MVP set per decision T-07; the three stretch scenes
 * (`mvp: false`) joined in Phase 7.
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
    copy: { focusLabel: "Current focus", locationLabel: "Based in", markersHeading: "Highlights" },
    scrollLength: 1.5,
    mvp: false,
    // The bio stays on the Arrival plate, where a recruiter sees it first (owner, 2026-12-10).
    content: ["profile"],
    keyLightClass: "G",
    describeText:
      "A small home planet with a thin blue atmosphere, circled by four slow markers: two for the degrees, one for leadership and one for the violin.",
    camera: {
      landscape: { position: [219, 82.8, -107.3], target: [161.1, 40, -181.1], hFov: 70 },
      portrait: { position: [217.3, 78.8, -115], target: [202.8, 15.2, -177.8], hFov: 62 },
    },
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
    // Leadership stays in the Experience panel; this ring adds its plates (owner, 2026-12-10).
    heading: "Achievements",
    copy: {
      serviceHeading: "Service",
      competitiveHeading: "Competitive programming",
      academicHeading: "Academic results",
      academicNote: "My NPTEL certifications and CGPA are listed under Education.",
      leadershipHeading: "Leadership",
      leadershipNote: "My leadership roles are listed under Experience.",
    },
    scrollLength: 2,
    mvp: false,
    content: ["achievements", "integrations"],
    keyLightClass: "G",
    describeText:
      "An observatory ring that turns slowly back and forth. Flat survey plates line it, each marked with a glyph of light: a seal for each academic result, rising bars for LeetCode, a cross in a circle for each service award. A second, raised arc holds one plate for each leadership role.",
    camera: {
      landscape: { position: [2088.7, 148.2, -2437.3], target: [2082.6, 35.6, -2585], hFov: 68 },
      portrait: { position: [2106.5, 118.5, -2473], target: [2139.5, 14.6, -2539.1], hFov: 62 },
    },
  },
  {
    id: "beyond",
    order: 8,
    navLabel: "Beyond",
    heading: "Beyond technology",
    copy: { pluckLabel: "Pluck a string" },
    scrollLength: 2,
    mvp: false,
    content: ["interests"],
    keyLightClass: "K",
    describeText:
      "Warm light. Four luminous strings, tuned like a violin's, G, D, A and E, sway as standing waves in front of a curved arc of eighty-eight thin bars of light, a piano keyboard drawn in light. A warm nebula swells slowly behind them, like a bow.",
    // The strings side on, with the arc of keys behind them, then closer and centred once the panel has gone.
    camera: {
      landscape: { position: [2223.8, 156.5, -3125.9], target: [2647.2, 22.1, -3159.2], hFov: 66 },
      portrait: { position: [2338.2, 142.7, -3134.6], target: [2558.2, -63, -3011.2], hFov: 60 },
      waypoints: [
        {
          landscape: { position: [2398.2, 98, -3124], target: [2603.2, 10, -3008.3], hFov: 66 },
          portrait: { position: [2354.2, 130, -3149.8], target: [2596.5, -10, -3000.9], hFov: 60 },
        },
      ],
    },
  },
  {
    id: "contact",
    order: 9,
    navLabel: "Contact",
    heading: "Contact",
    copy: { backToStartLabel: "Back to the start", copyEmailLabel: "Copy email" },
    // One viewport longer than the plate needs: the last stretch is the route-reveal ending (config/world.ts ENDING).
    scrollLength: 2.2,
    mvp: true,
    content: ["links", "resume"],
    keyLightClass: "F",
    describeText: "A slim relay station with four dishes, one for each way to get in touch.",
    camera: {
      // Moved with the Contact anchor in Phase 7 (by 810, 0, −880): the framing is unchanged.
      landscape: { position: [2820.5, 36.1, -3342.6], target: [2878.4, 10.9, -3464.3], hFov: 66 },
      portrait: { position: [2869.6, 42.2, -3366], target: [2924.8, -3.9, -3433.5], hFov: 60 },
      // Phase 9 ending. Landscape: a side view from 45° up, the route left to right from Arrival to Contact like the
      // timeline it is, panned right to clear the route map. Portrait: from high above and beyond Contact, looking
      // back, so the route runs up the screen, Contact above the footer.
      outro: {
        landscape: { position: [3520, 3030, 554], target: [1206, -10, -1416], hFov: 70 },
        portrait: { position: [3708, 2610, -4353], target: [1854, -10, -2177], hFov: 64 },
      },
    },
  },
];
