import type { Achievement, Interest } from "@/types/content";

/**
 * Academic results live with education/certifications; LeetCode lives in integrations.
 * This file holds the remaining achievements (C-33) and the interests (Scene 8).
 */
export const achievements: Achievement[] = [
  { id: "ncc-a", title: "NCC 'A' Certificate", kind: "service", surfaces: ["universe", "quick"], sources: ["1P", "2P", "TnP"] },
  { id: "jrc-captain", title: "Former Junior Red Cross (JRC) Captain", kind: "service", surfaces: ["universe", "quick"], sources: ["2P", "TnP"] },
  {
    id: "nss",
    title: "NSS volunteer",
    detail: "Community service and social outreach.",
    kind: "service",
    surfaces: ["universe", "quick"],
    sources: ["2P", "TnP"],
  },
];

export const interests: Interest[] = [
  {
    id: "violin",
    label: "Violin",
    // C-28: resume wording.
    description: "Classically trained violinist with 10+ years of experience.",
    surfaces: ["universe", "quick"],
    sources: ["1P", "2P", "TnP"],
  },
  {
    id: "piano",
    label: "Piano",
    description: "Piano Grade Certificate holder.",
    surfaces: ["universe", "quick"],
    sources: ["2P", "TnP", "SUM"],
  },
  {
    // C-30: confirmed as a player, not at a professional level. No level claim is made.
    id: "badminton",
    label: "Badminton",
    description: "Plays badminton.",
    surfaces: ["universe", "quick"],
    sources: ["user"],
  },
];
