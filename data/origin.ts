import type { OriginMarker } from "@/types/content";

/**
 * Scene 2 (About): four orienting facts around the home planet, each leading to its scene (§B Scene 2). Leadership
 * leads to Experience, where the roles are listed (owner, 2026-12-10). Wording follows the resumes.
 *
 * Kept out of `profile.ts`, which a client island imports for `links`: only the server-rendered panel and the lazily
 * loaded About region need these.
 */
export const originMarkers: OriginMarker[] = [
  { id: "nitt", label: "Computer Science and Engineering at NIT Trichy", targetSceneId: "education", sources: ["1P", "2P"] },
  { id: "iitm", label: "Data Science and Applications at IIT Madras, online", targetSceneId: "education", sources: ["1P", "2P"] },
  { id: "leadership", label: "Head of the Nittfest Marketing Team", targetSceneId: "experience", sources: ["1P", "2P"] },
  { id: "violin", label: "Classically trained violinist", targetSceneId: "beyond", sources: ["1P", "2P"] },
];
