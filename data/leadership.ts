import type { Leadership } from "@/types/content";

/**
 * Decision T-18: leadership is part of the MVP. It appears in Quick View and in the
 * Experience scene panel (the owner targets tech + management roles), and in Scene 7 later.
 */
export const leadership: Leadership[] = [
  {
    id: "nittfest-marketing",
    role: "Head, Nittfest Marketing Team",
    organisation: "Nittfest, NIT Trichy's annual fest",
    start: "2026-03",
    end: null,
    status: "in-progress",
    summary:
      "Negotiated sponsorships and prepared MoUs and branding reports for 40+ partner organizations for NIT Trichy's annual fest.",
    surfaces: ["universe", "quick"],
    sources: ["1P", "2P", "TnP"],
  },
  {
    id: "vortex-publicity",
    role: "Manager, Vortex Publicity Team",
    organisation: "Vortex, department symposium",
    start: "2026-03",
    end: null,
    status: "in-progress",
    summary:
      "Ran publicity across 4 cities (Chennai, Coimbatore, Madurai, Trichy), coordinating with colleges and student communities for the department symposium.",
    surfaces: ["universe", "quick"],
    sources: ["1P", "2P", "TnP"],
  },
  {
    id: "festember-events",
    role: "Manager, Festember Events Team",
    organisation: "Festember",
    start: "2025-08",
    end: "2025-09",
    status: "complete",
    summary: "Coordinated logistics, hospitality, and on-ground execution for the Music and Literary clusters.",
    surfaces: ["universe", "quick"],
    sources: ["2P", "TnP"],
  },
  {
    id: "glnp-orientation",
    role: "Manager, GLnP Orientation",
    organisation: "GLnP",
    start: "2025-04",
    end: "2025-10",
    status: "complete",
    summary: "Led a 13-member team delivering 7+ guest lectures and 3+ proshows for 1,200+ first-year students over 7+ days.",
    surfaces: ["universe", "quick"],
    sources: ["1P", "2P", "TnP"],
  },
];
