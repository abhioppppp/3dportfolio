import type { Project } from "@/types/content";

/**
 * Galaxy projects (decision T-02). `visual` holds each planet's identity (§B Scene 5); it is presentation only.
 */
export const projects: Project[] = [
  {
    id: "megabot",
    title: "Megabot",
    subtitle: "Agentic AI and RAG",
    date: "2026-12",
    status: "in-progress",
    summary:
      "A React + FastAPI chat platform that routes uploaded documents to structured or unstructured stores and decides when to apply RAG.",
    bullets: [
      "Building a React + FastAPI chat platform that routes uploaded documents to structured or unstructured stores by data type and decides when to apply RAG.",
      "Implemented storage and retrieval on SQLite with sqlite-vec and FTS5, with agent selection across 4 agents (Direct Chat, RAG, SQL, Course with custom tools) running on free OpenRouter models.",
      "Added a live trace panel that shows each routing and retrieval step.",
    ],
    tech: ["react", "fastapi", "sqlite", "sqlite-vec", "fts5", "rag", "agentic-ai", "llms"],
    // C-09: internship project. Shown as the owner's work; no code, demo or screenshots are public.
    links: {},
    publicArtifacts: "none",
    featured: true,
    order: 1,
    relatedIds: ["genworx"],
    // Router world: a faceted, structured half (SQL) and a soft, clouded half (vector store) around a bright core,
    // with 4 moons for the 4 agents and an inbound stream of documents.
    visual: {
      archetype: "router-world",
      seed: 2612,
      palette: ["#161c29", "#46526b", "#b4c0d8"],
      atmosphere: "#aabfff",
      params: { radius: 10, noiseScale: 2.2, octaves: 4, split: 1, glow: 1, moons: 4 },
    },
    surfaces: ["universe", "quick"],
    sources: ["1P", "2P", "TnP", "user"],
  },
  {
    id: "annvaya",
    title: "Annvaya Mentoring Platform",
    date: "2026-09",
    status: "complete",
    role: "Backend developer and code reviewer, 5-member team",
    summary:
      "A student mentoring and career-support platform built as an IIT Madras BS Software Engineering project.",
    bullets: [
      "Backend developer and code reviewer in a 5-member team building a student mentoring and career-support platform (IIT Madras BS Software Engineering project) with 19 user stories across 7 epics.",
      "Built the FastAPI engagement module (messaging, notifications, reviews, announcements, events) with automated tests.",
      // C-07: confirmed by the owner as their own work.
      "Developed an AI-powered RAG chatbot using LangChain, LangGraph, vector databases, and LLMs.",
    ],
    tech: ["fastapi", "python", "rag", "langchain", "langgraph", "vector-databases", "llms"],
    links: {},
    publicArtifacts: "allowed",
    featured: true,
    order: 2,
    relatedIds: ["iitm-bs"],
    // Binary system: mentor and student stars joined by a filament; 19 satellites (user stories) in 7 bands (epics),
    // 5 brighter for the engagement module.
    visual: {
      archetype: "binary-system",
      seed: 2609,
      palette: ["#d9824a", "#ffc58f", "#fff1e0"],
      atmosphere: "#ffd2a1",
      params: { radius: 6, companionRadius: 4.4, separation: 22, satellites: 19, bands: 7, engagementSatellites: 5, selfLit: 1, noiseScale: 3, octaves: 3 },
    },
    surfaces: ["universe", "quick"],
    sources: ["1P", "2P", "TnP", "user"],
  },
  {
    id: "cinema-demand",
    title: "Multi-Agent Cinema Demand Intelligence Platform",
    date: "2026-06",
    status: "complete",
    summary:
      "A 3-agent AI platform that predicts cinema demand and turns forecasts into staffing, scheduling, and ticket-pricing recommendations.",
    bullets: [
      "Built a 3-agent AI platform (Forecast, Explanation, Recommendation) that predicts cinema demand and turns forecasts into staffing, scheduling, and ticket-pricing recommendations.",
      "Improved forecast accuracy with LightGBM and XGBoost using lag, rolling, EWM, and seasonality features, time-series split cross-validation, and hyperparameter optimization.",
      "Used explainable AI and LLM-based reasoning to identify key demand drivers and interpret forecasts.",
    ],
    tech: ["lightgbm", "xgboost", "agentic-ai", "llms"],
    links: {},
    publicArtifacts: "allowed",
    featured: true,
    order: 3,
    relatedIds: [],
    // Banded gas giant whose bands ripple with a seasonal wave, lit by a projector beam; 3 moons for the agents.
    visual: {
      archetype: "gas-giant",
      seed: 2606,
      palette: ["#2e2420", "#86664f", "#e8d2b6"],
      atmosphere: "#fff4ea",
      params: { radius: 13, bands: 15, bandWarp: 2.6, bandWave: 0.35, noiseScale: 1.6, octaves: 3, moons: 3, beam: 1 },
    },
    surfaces: ["universe", "quick"],
    sources: ["2P", "SUM"],
  },
  {
    id: "smart-mcq",
    title: "Smart MCQ Solver",
    subtitle: "NLP",
    date: "2026-03",
    status: "complete",
    summary: "Three NLP approaches to answering multiple-choice questions, benchmarked with ranking pipelines.",
    bullets: [
      "Benchmarked 3 approaches (TF-IDF retrieval, Word2Vec + MLP, BERT semantic classification) with ranking pipelines, reaching an out-of-fold MAP@3 of ~0.996.",
      "Tracked experiments, hyperparameter tuning, and evaluation with Weights & Biases (W&B).",
    ],
    tech: ["tf-idf", "word2vec", "bert", "wandb"],
    links: {},
    publicArtifacts: "allowed",
    featured: true,
    order: 4,
    relatedIds: [],
    // Three orbital tracks (TF-IDF, Word2Vec + MLP, BERT) that converge on one bright point: one ranking.
    visual: {
      archetype: "convergent-tracks",
      seed: 2603,
      palette: ["#15232a", "#3b5d63", "#a3c4c1"],
      atmosphere: "#cad7ff",
      params: { radius: 8, noiseScale: 3, octaves: 4, tracks: 3 },
    },
    surfaces: ["universe", "quick"],
    sources: ["1P", "2P", "TnP"],
  },
  {
    id: "marketplace",
    title: "Marketplace Web Application",
    date: "2025-12",
    status: "complete",
    summary: "A full-stack e-commerce marketplace with Gemini-powered features and analytics dashboards.",
    bullets: [
      "Built a full-stack e-commerce marketplace with Angular, Node.js, and MySQL (Sequelize ORM), including JWT authentication, RESTful APIs, and relational data modeling.",
      "Integrated Google Gemini API features and built analytics dashboards for marketplace operations.",
    ],
    tech: ["angular", "nodejs", "mysql", "sequelize", "rest-apis", "google-gemini-api"],
    links: {},
    publicArtifacts: "allowed",
    featured: false,
    order: 5,
    relatedIds: [],
    // Faceted trading-post world with a docking ring and cargo pods moving between ring and surface.
    visual: {
      archetype: "trading-post",
      seed: 2512,
      palette: ["#29241d", "#6c604e", "#cdbe9d"],
      atmosphere: "#ffcc6f",
      params: { radius: 8.5, facets: 1, noiseScale: 1.4, octaves: 2, pods: 14 },
    },
    surfaces: ["universe", "quick"],
    sources: ["2P"],
  },
  {
    id: "trekking",
    title: "Trekking Management Application",
    date: "2025-10",
    status: "complete",
    summary: "A full-stack trekking platform with role-based access, dashboards, caching and background jobs.",
    bullets: [
      "Built a full-stack trekking platform with Flask and Vue.js, including role-based access control, REST APIs, and interactive dashboards for bookings, staff assignments, and participants.",
      "Added Redis caching and Celery asynchronous jobs for reminders, reports, and CSV exports.",
    ],
    tech: ["flask", "vuejs", "rest-apis", "redis", "celery"],
    links: {},
    publicArtifacts: "allowed",
    featured: false,
    order: 6,
    relatedIds: [],
    // Rocky world with displaced mountains and a trail winding up to a summit beacon.
    visual: {
      archetype: "terrain-world",
      seed: 2510,
      palette: ["#1c1a18", "#585044", "#cbc2b2"],
      atmosphere: "#f8f7ff",
      params: { radius: 8.5, displace: 1.2, noiseScale: 2.2, octaves: 5, trailTurns: 3 },
    },
    surfaces: ["universe", "quick"],
    sources: ["1P", "2P", "TnP"],
  },
];
