# Project skill provenance

Skills in `.claude/skills/` were copied (not symlinked) from these sources on 2026-12-09
after manual review of every installed file. All are MIT-licensed; each skill folder
carries its upstream `LICENSE.txt` (except r3f-best-practices, whose upstream repo
declares MIT in package.json and the SKILL.md frontmatter but ships no LICENSE file).

| Skills | Source | Commit | Notes |
|---|---|---|---|
| gsap-core, gsap-timeline, gsap-scrolltrigger, gsap-react, gsap-performance, gsap-utils, gsap-plugins | https://github.com/greensock/gsap-skills (official, GreenSock) | aed9cfd (2026-04-21) | `gsap-frameworks` (Vue/Svelte) intentionally skipped |
| threejs-fundamentals, -geometry, -materials, -lighting, -textures, -loaders, -asset-pipeline, -animation, -interaction, -shaders, -postprocessing, -performance, -react-three-fiber | https://github.com/cloudai-x/threejs-skills | 0e18186 (2026-10-19) | Targets three r186, @react-three/fiber 9.8, React 19, drei 10.7 |
| r3f-best-practices | https://github.com/emalorenzo/three-agent-skills | f950f95 (2026-01-28) | Lists ~70 rule IDs; only 7 rule files exist upstream. Recommends `forwardRef` (outdated for React 19) |
| particles-gpu, shader-noise | https://github.com/bbeierle12/skill-mcp-claude | ae6cc9d (2026-12-09) | Only SKILL.md + existing reference files copied; `_meta.json` omitted. Their "File Structure" sections list helper files that do not exist upstream. particles-gpu uses pre-v9 `<bufferAttribute>` props |

## Updating

Re-clone the source at a newer commit, diff against the folder here, review the changes,
then copy. Do not run any scripts from the source repos.
