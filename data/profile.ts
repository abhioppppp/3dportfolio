import { TBD, type Links, type Profile } from "@/types/content";

export const profile: Profile = {
  name: "Abhinav Anand",
  tagline: "Building at the intersection of Software Engineering and Artificial Intelligence",
  // Draft built only from verified facts. Needs the owner's sign-off (bioApproved) before launch.
  bio: "Computer Science and Engineering student at NIT Trichy, also pursuing the IIT Madras BS in Data Science and Applications. I build agentic AI systems and full-stack platforms, and I lead the Nittfest Marketing Team. Joining Qualcomm as an Interim Engineering Intern in summer 2027. Classically trained violinist.",
  bioApproved: false,
  currentFocus: "Agentic AI and RAG systems, as a Winter Intern at Genworx.ai",
  // Lives in Chennai; studies at NIT Trichy (owner, 2026-12-09).
  location: "Chennai, India (studying in Tiruchirappalli)",
  email: "abhinavanand0409@gmail.com",
  availability: TBD,
  sources: ["1P", "2P", "SUM"],
};

/** Decision T-05: no phone number, no on-campus (TnP) material, no other personal details. */
export const links: Links = {
  github: {
    label: "GitHub",
    href: "https://github.com/abhioppppp",
    ariaLabel: "Abhinav Anand on GitHub (opens in a new tab)",
    external: true,
  },
  linkedin: {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/abhinav-anand-140328392",
    ariaLabel: "Abhinav Anand on LinkedIn (opens in a new tab)",
    external: true,
  },
  leetcode: {
    label: "LeetCode",
    href: "https://leetcode.com/u/QhXydeIoVQ/",
    ariaLabel: "Abhinav Anand on LeetCode (opens in a new tab)",
    external: true,
  },
  email: {
    label: "Email",
    href: "mailto:abhinavanand0409@gmail.com",
    ariaLabel: "Email Abhinav Anand",
    external: false,
  },
  quickView: {
    label: "Quick view",
    href: "/quick",
    ariaLabel: "Quick view: all content on one plain page",
    external: false,
  },
  resume: {
    label: "Download resume",
    // T-05: the owner's 1-page resume with the phone number removed (no other change).
    href: "/resume/Abhinav-Anand-Resume.pdf",
    ariaLabel: "Download resume (PDF)",
    external: false,
  },
};
