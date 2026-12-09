import type { Integrations } from "@/types/content";

export const integrations: Integrations = {
  // T-15: build-time fetch of a curated repo list (Phase 5). The owner picks featuredRepos.
  github: {
    username: "abhioppppp",
    profileUrl: "https://github.com/abhioppppp",
    featuredRepos: [],
    fields: ["description", "language", "topics", "updatedAt", "homepage"],
    showStars: false,
  },
  // T-16: manual values only, shown with their "as of" date. C-27: supplied by the owner.
  leetcode: {
    username: "QhXydeIoVQ",
    profileUrl: "https://leetcode.com/u/QhXydeIoVQ/",
    solved: 321,
    asOf: "2026-12-09",
  },
};
