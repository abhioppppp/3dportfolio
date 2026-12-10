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

/**
 * T-17: sound is on by default (owner, 2026-12-10) and the Sound toggle turns it off. It still starts only after a user
 * gesture (the browser's rule): the visitor's first click, tap or key press. Everything is synthesised (config/audio.ts), so
 * there are no audio files and no audio credits. The violin phrase for Scene 8 (§I.6) joins when it is recorded.
 */
export const audio: AudioSettings = {
  defaultEnabled: true,
};

/** Third-party assets and their licences. Fonts are listed here once chosen assets ship. */
export const credits: Credit[] = [
  {
    asset: "Hanken Grotesk typeface",
    // Designer field of google/fonts ofl/hankengrotesk/METADATA.pb, verified 2026-12-10.
    author: "Alfredo Marco Pradil, Hanken Design Co.",
    sourceUrl: "https://fonts.google.com/specimen/Hanken+Grotesk",
    licence: "SIL Open Font License 1.1",
  },
];
