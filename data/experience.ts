import type { Experience } from "@/types/content";

/** Oldest last in this array; display order is derived from dates. Role titles: C-01, C-02, C-04. */
export const experience: Experience[] = [
  {
    // Confirmed by the owner on 2026-12-09: an accepted, upcoming internship. Not on the resumes yet.
    // Exact start and end months are not known; replace "2027" with "YYYY-MM" values when they are.
    id: "qualcomm",
    org: "Qualcomm",
    shortOrg: "Qualcomm",
    role: "Interim Engineering Intern",
    start: "2027",
    end: "2027",
    periodLabel: "Summer 2027",
    status: "upcoming",
    bullets: [],
    tech: [],
    relatedIds: [],
    visual: { archetype: "beacon", seed: 2706, params: {} },
    surfaces: ["universe", "quick"],
    sources: ["user"],
  },
  {
    id: "genworx",
    org: "Genworx.ai",
    shortOrg: "Genworx.ai",
    role: "Winter Intern",
    start: "2026-12",
    end: "2027-01",
    status: "in-progress",
    bullets: [
      "Building agentic AI applications with LangChain, LangGraph, Google ADK, and MCP, including Retrieval-Augmented Generation (RAG) pipelines, through daily hands-on coding.",
      "Developing an end-to-end document-routing chat platform with agent selection and custom tools as the internship project (Megabot).",
    ],
    tech: ["langchain", "langgraph", "google-adk", "mcp", "rag", "agentic-ai"],
    relatedIds: ["megabot"],
    visual: { archetype: "agent-hub", seed: 3107, params: {} },
    surfaces: ["universe", "quick"],
    sources: ["1P", "2P", "TnP"],
  },
  {
    id: "sciera",
    org: "Sciera Inc",
    shortOrg: "Sciera",
    role: "Winter Intern",
    start: "2025-12",
    end: "2026-01",
    status: "complete",
    bullets: [
      // C-03: the more conservative wording.
      "Contributed to the migration of an enterprise timesheet management platform serving 1,000+ daily users from PHP to Node.js/Express.js and MongoDB, within a production codebase of 100+ modules.",
      "Built features across 4 core modules (task planning, attendance, leave management, shift scheduling) by developing RESTful APIs, MongoDB data operations, and Angular frontend integrations.",
    ],
    tech: ["nodejs", "expressjs", "mongodb", "angular", "rest-apis", "javascript"],
    relatedIds: [],
    visual: { archetype: "modular-lattice", seed: 2512, params: { modules: 100, coreModules: 4 } },
    surfaces: ["universe", "quick"],
    sources: ["1P", "2P", "TnP"],
  },
  {
    id: "assure",
    org: "Assure eServices Pvt Ltd",
    shortOrg: "Assure eServices",
    role: "Data Analytics Intern",
    start: "2025-05",
    end: "2025-06",
    status: "complete",
    bullets: [
      "Cleaned, preprocessed, and analyzed real client datasets using SQL and Python (Pandas, NumPy) for exploratory analysis.",
      "Built Power BI dashboards for business reporting and decision support.",
    ],
    // C-05: Excel added to tech.
    tech: ["sql", "python", "pandas", "numpy", "power-bi", "excel"],
    relatedIds: [],
    visual: { archetype: "observation-station", seed: 2505, params: {} },
    surfaces: ["universe", "quick"],
    sources: ["1P", "2P", "TnP"],
  },
];
