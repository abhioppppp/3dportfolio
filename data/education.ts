import type { Certification, Education, Schooling } from "@/types/content";

export const education: Education[] = [
  {
    id: "nitt-btech",
    institution: "National Institute of Technology, Tiruchirappalli",
    shortName: "NIT Trichy",
    programme: "B.Tech, Computer Science and Engineering",
    mode: "campus",
    start: "2024",
    end: "2028",
    endExpected: true,
    status: "in-progress",
    grade: "CGPA 8.88",
    // C-38: update with each new resume.
    gradeAsOf: "2026-12",
    // C-15: confirmed by the owner.
    minors: [{ label: "Minor in Management", sources: ["SUM", "user"] }],
    milestones: [],
    notes: [],
    surfaces: ["universe", "quick"],
    sources: ["1P", "2P", "TnP"],
  },
  {
    id: "iitm-bs",
    institution: "Indian Institute of Technology Madras",
    shortName: "IIT Madras",
    programme: "BS, Data Science and Applications",
    mode: "online",
    // Supplied by the owner on 2026-12-09.
    start: "2024",
    end: "2028",
    endExpected: true,
    status: "in-progress",
    minors: [],
    milestones: [
      { id: "diploma-programming", label: "Diploma in Programming", status: "complete" },
      { id: "diploma-data-science", label: "Diploma in Data Science", status: "complete" },
      { id: "bsc-level", label: "BSc degree level", status: "in-progress" },
    ],
    notes: ["Completed the Diploma in Programming and the Diploma in Data Science; now at the BSc degree level."],
    surfaces: ["universe", "quick"],
    sources: ["1P", "2P", "TnP"],
  },
];

/** Decision T-23: Quick View only, without school names. */
export const schooling: Schooling[] = [
  { id: "class-xii", level: "Class XII", board: "CBSE", year: "2024", score: "95.0%", surfaces: ["quick"], sources: ["1P", "2P"] },
  { id: "class-x", level: "Class X", board: "CBSE", year: "2022", score: "97.8%", surfaces: ["quick"], sources: ["1P", "2P"] },
];

export const certifications: Certification[] = [
  {
    id: "nptel-oop",
    title: "Fundamentals of Object Oriented Programming",
    platform: "NPTEL",
    issuer: "IIT Roorkee",
    score: "97%",
    distinction: "Top 1% of learners",
    surfaces: ["universe", "quick"],
    sources: ["1P", "2P", "TnP"],
  },
  {
    id: "nptel-math-econ",
    title: "Mathematics for Economics",
    platform: "NPTEL",
    score: "94%",
    surfaces: ["universe", "quick"],
    sources: ["1P", "2P", "TnP"],
  },
  {
    // T-24: Quick View only. Issuing platform not stated in the source.
    id: "wildlife-ecology",
    title: "Wildlife Ecology",
    score: "99%",
    surfaces: ["quick"],
    sources: ["2P"],
  },
];
