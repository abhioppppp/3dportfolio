import { TBD, type AudioSettings, type Credit, type ResumeData, type Seo } from "@/types/content";

export const seo: Seo = {
  // T-25: domain not chosen yet. Needed for canonical URLs, sitemap and Open Graph.
  siteUrl: TBD,
  title: "Abhinav Anand: Software Engineering and AI",
  quickTitle: "Abhinav Anand: Quick view",
  description:
    "Abhinav Anand builds at the intersection of software engineering and AI: agentic AI and RAG systems, full-stack platforms, and team leadership. B.Tech CSE at NIT Trichy.",
  ogImageAlt: "Abhinav Anand: two interlocking orbital rings in a deep star field",
  jsonLd: {
    sameAs: [
      "https://github.com/abhioppppp",
      "https://www.linkedin.com/in/abhinav-anand-140328392",
      "https://leetcode.com/u/QhXydeIoVQ/",
    ],
    alumniOf: ["National Institute of Technology, Tiruchirappalli", "Indian Institute of Technology Madras"],
  },
};

/**
 * T-05: only the owner's 1-page resume, with the phone number removed, is published.
 * The on-campus (TnP) resume never is. Regenerate the PDF whenever the resume changes.
 */
export const resume: ResumeData = {
  downloads: [
    {
      label: "Resume (1 page, PDF)",
      href: "/resume/Abhinav-Anand-Resume.pdf",
      variant: "1-page",
      updatedAt: "2026-12-09",
    },
  ],
};

/** T-17: sound is off by default and starts only after a user gesture. Tracks are added in Phase 8. */
export const audio: AudioSettings = {
  defaultEnabled: false,
  masterVolume: 0.8,
};

/** Third-party assets and their licences. Fonts are listed here once chosen assets ship. */
export const credits: Credit[] = [
  {
    asset: "Geologica typeface",
    // Designer field of google/fonts ofl/geologica/METADATA.pb, verified 2026-12-09.
    author: "Monokrom, Sindre Bremnes, Frode Helland",
    sourceUrl: "https://fonts.google.com/specimen/Geologica",
    licence: "SIL Open Font License 1.1",
  },
];
