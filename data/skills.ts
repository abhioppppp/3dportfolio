import type { Skill, SkillCategory } from "@/types/content";

/**
 * Skills, grouped. No proficiency levels anywhere: usage and constellation links are derived
 * from `projects[].tech` and `experience[].tech` (lib/content/skills.ts).
 * Excluded by decision: Docker (C-19), "embeddings" (C-21), AI editor tooling (C-24).
 */
export const skillCategories: SkillCategory[] = [
  { id: "languages", label: "Languages", order: 1 },
  { id: "frontend", label: "Frontend", order: 2 },
  { id: "backend", label: "Backend", order: 3 },
  { id: "databases", label: "Databases", order: 4 },
  { id: "ai-ml", label: "AI & ML", order: 5 },
  { id: "data", label: "Data", order: 6 },
  { id: "tools-infra", label: "Tools & Infrastructure", order: 7 },
];

const R = ["1P", "2P", "TnP"] as const;

export const skills: Skill[] = [
  // Languages
  { id: "c", label: "C", categoryId: "languages", aliases: [], sources: [...R] },
  { id: "cpp", label: "C++", categoryId: "languages", aliases: [], sources: [...R] },
  { id: "python", label: "Python", categoryId: "languages", aliases: [], sources: [...R] },
  { id: "javascript", label: "JavaScript (ES6+)", categoryId: "languages", aliases: ["JS"], sources: [...R] },
  { id: "typescript", label: "TypeScript", categoryId: "languages", aliases: ["TS"], sources: [...R] },
  { id: "sql", label: "SQL", categoryId: "languages", aliases: [], sources: [...R] },

  // Frontend
  { id: "react", label: "React", categoryId: "frontend", aliases: [], sources: [...R] },
  { id: "nextjs", label: "Next.js", categoryId: "frontend", aliases: [], sources: ["SUM", "user"] },
  { id: "angular", label: "Angular", categoryId: "frontend", aliases: [], sources: [...R] },
  { id: "vuejs", label: "Vue.js", categoryId: "frontend", aliases: ["Vue"], sources: [...R] },
  { id: "html", label: "HTML", categoryId: "frontend", aliases: ["HTML5"], sources: ["SUM", "TnP"] },
  { id: "css", label: "CSS", categoryId: "frontend", aliases: ["CSS3"], sources: ["SUM", "TnP"] },

  // Backend
  { id: "fastapi", label: "FastAPI", categoryId: "backend", aliases: [], sources: [...R] },
  { id: "flask", label: "Flask", categoryId: "backend", aliases: [], sources: [...R] },
  { id: "nodejs", label: "Node.js", categoryId: "backend", aliases: ["Node"], sources: [...R] },
  { id: "expressjs", label: "Express.js", categoryId: "backend", aliases: ["Express"], sources: [...R] },
  { id: "rest-apis", label: "REST APIs", categoryId: "backend", aliases: ["RESTful APIs"], sources: [...R] },

  // Databases
  { id: "mongodb", label: "MongoDB", categoryId: "databases", aliases: [], sources: [...R] },
  { id: "mysql", label: "MySQL", categoryId: "databases", aliases: [], sources: [...R] },
  { id: "sequelize", label: "Sequelize ORM", categoryId: "databases", aliases: ["Sequelize"], sources: ["2P"] },
  { id: "sqlite", label: "SQLite", categoryId: "databases", aliases: [], sources: [...R] },
  { id: "sqlite-vec", label: "sqlite-vec", categoryId: "databases", aliases: [], sources: ["1P", "2P"] },
  { id: "fts5", label: "FTS5", categoryId: "databases", aliases: [], sources: ["1P", "2P"] },
  { id: "vector-databases", label: "Vector databases", categoryId: "databases", aliases: [], sources: ["SUM", "TnP", "user"] },

  // AI & ML
  { id: "langchain", label: "LangChain", categoryId: "ai-ml", aliases: [], sources: [...R] },
  { id: "langgraph", label: "LangGraph", categoryId: "ai-ml", aliases: [], sources: [...R] },
  { id: "google-adk", label: "Google ADK", categoryId: "ai-ml", aliases: [], sources: [...R] },
  { id: "mcp", label: "MCP", categoryId: "ai-ml", aliases: ["Model Context Protocol"], sources: [...R] },
  { id: "rag", label: "RAG", categoryId: "ai-ml", aliases: ["Retrieval-Augmented Generation"], sources: [...R] },
  { id: "agentic-ai", label: "Agentic AI", categoryId: "ai-ml", aliases: [], sources: ["1P", "2P", "TnP"] },
  { id: "llms", label: "LLMs", categoryId: "ai-ml", aliases: ["Large language models"], sources: ["2P", "TnP", "user"] },
  { id: "google-gemini-api", label: "Google Gemini API", categoryId: "ai-ml", aliases: ["Gemini"], sources: ["2P"] },
  { id: "scikit-learn", label: "Scikit-learn", categoryId: "ai-ml", aliases: [], sources: [...R] },
  { id: "lightgbm", label: "LightGBM", categoryId: "ai-ml", aliases: [], sources: [...R] },
  { id: "xgboost", label: "XGBoost", categoryId: "ai-ml", aliases: [], sources: [...R] },
  { id: "bert", label: "BERT", categoryId: "ai-ml", aliases: [], sources: [...R] },
  { id: "tf-idf", label: "TF-IDF", categoryId: "ai-ml", aliases: [], sources: ["1P", "2P", "TnP"] },
  { id: "word2vec", label: "Word2Vec", categoryId: "ai-ml", aliases: [], sources: ["1P", "2P", "TnP"] },

  // Data
  { id: "pandas", label: "Pandas", categoryId: "data", aliases: [], sources: [...R] },
  { id: "numpy", label: "NumPy", categoryId: "data", aliases: [], sources: [...R] },
  { id: "power-bi", label: "Power BI", categoryId: "data", aliases: [], sources: [...R] },
  { id: "excel", label: "Excel", categoryId: "data", aliases: [], sources: ["TnP"] },

  // Tools & Infrastructure
  { id: "git", label: "Git", categoryId: "tools-infra", aliases: [], sources: [...R] },
  { id: "github", label: "GitHub", categoryId: "tools-infra", aliases: [], sources: [...R] },
  { id: "redis", label: "Redis", categoryId: "tools-infra", aliases: [], sources: [...R] },
  { id: "celery", label: "Celery", categoryId: "tools-infra", aliases: [], sources: [...R] },
  { id: "postman", label: "Postman", categoryId: "tools-infra", aliases: [], sources: ["SUM", "TnP"] },
  { id: "wandb", label: "Weights & Biases", categoryId: "tools-infra", aliases: ["W&B"], sources: [...R] },
];
