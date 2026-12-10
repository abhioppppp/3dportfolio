# 3D Portfolio — Project Instructions

An immersive, cinematic personal portfolio built around a genuine real-time 3D environment.
Status: Phase 10 (production hardening: security headers and CSP, poster stills, budgets, Lighthouse CI, GitHub Actions CI, launch check) done 2026-12-10; all planned phases are done. Not deployed: no GitHub repository or Vercel deploy without the owner's explicit yes. Still with the owner: the domain, featured repos, visual reviews (Phases 4, 7, 9 and the poster), real-device checks (Safari/iPhone, Android, frame rates, thermal run), the NVDA pass, the `/quick` budget decision, the LeetCode count, the violin recording for Scene 8. Current state, open items and launch blockers: `docs/PROGRESS.md`. Full design: `docs/BLUEPRINT.md` (approved 2026-12-09 with the decisions below).

## Commands

- `npm run dev` / `npm run build` / `npm run start`
- `npm run check`: typecheck + lint + unit tests. Run it before calling work done. (The old "reading 'config'" Vitest failure came from a lowercase drive letter in the working directory; `vitest.config.ts` normalises it.)
- `npm run budgets` (after a build): gzip budgets for initial JS and the big chunks. `npm run lhci`: Lighthouse CI on the production build (`lighthouserc.json`). `npm run stills`: recapture the Arrival poster stills and the Open Graph image from the real scene (needs a running server, `BASE_URL`). `npm run launch:check`: fails while anything the owner must supply before launch is missing.
- `npm run snapshot:github`: refresh `data/snapshots/github.json` from the live API (strict: writes nothing if any repo fails). `GITHUB_TOKEN` optional; `GITHUB_FETCH=off` makes the build use the snapshot only.
- `npm run tokens`: regenerate `styles/tokens.css` from `config/tokens.ts` (a unit test fails on drift).
- `npm run test:e2e`: Playwright (Chromium and Firefox installed locally, Firefox for the sound spec only; builds and starts the app itself on port 3210, `E2E_PORT` overrides it, so it never reuses a stale server on 3000).

## Pinned versions (blueprint §D.6, re-checked 2026-12-09)

- next 16.5.x · react / react-dom 19.3.x (R3F 9.8 caps React `<19.4`) · TypeScript **6.0.x, not 7** (`eslint-config-next` needs `<6.1`) · Tailwind 4.3.x · ESLint 10.16.x · Vitest 5.1.x · Playwright 1.65.x.
- When three.js arrives (Phase 2): three / @types/three `~0.187.0` (postprocessing caps `<0.188`), @react-three/fiber `~9.8.2`, @react-three/drei `~10.7.9`, gsap `~3.15.1`, @gsap/react `~2.1.2`, lenis `~1.3.30`, zustand `~5.1.0`. No pre-release majors (R3F 10, drei 11, GSAP 4, Lenis 2).
- Known and accepted: npm prints `ERESOLVE overriding peer dependency` for `eslint-plugin-import`, `-jsx-a11y` and `-react` (their peer ranges stop at ESLint 9). Next documents ESLint 10 support since 16.4, ESLint 9 is end-of-life, and lint runs cleanly.
- React Compiler off. Cache Components off: GitHub details use `fetch` `next.revalidate` plus a route `revalidate = 86400` on `/` and `/quick` (previous caching model).

## Stack (non-negotiable unless the user changes it)

- **Next.js (App Router) + TypeScript (strict)**
- **three.js** for rendering: real geometry, lighting, materials and shaders. No faked 3D (CSS transforms, video loops or pre-rendered images standing in for the scene).
- **React Three Fiber** (`@react-three/fiber`) as the only React integration for three.js. No imperative renderer setup alongside it.
- **Drei** (`@react-three/drei`) for reusable helpers before writing custom ones.
- **GSAP** (+ ScrollTrigger, `@gsap/react` `useGSAP`) for cinematic, timeline- and scroll-driven animation.
- Before using any API, check the installed versions in `package.json`. Skills target three r186 / R3F 9 / React 19 / drei 10; adapt if versions differ.

## Installed project skills (`.claude/skills/`, provenance in `.claude/SKILL_SOURCES.md`)

| Need | Skill(s) |
|---|---|
| Three.js core APIs | `threejs-fundamentals`, `-geometry`, `-materials`, `-lighting`, `-textures`, `-loaders`, `-interaction`, `-animation` |
| Shaders / effects | `threejs-shaders`, `threejs-postprocessing`, `shader-noise` |
| Particles, galaxies, procedural fields | `particles-gpu` (+ `threejs-geometry` for instancing/BufferGeometry) |
| R3F + Drei | `threejs-react-three-fiber` (API reference), `r3f-best-practices` (review checklist) |
| Performance & assets | `threejs-performance`, `threejs-asset-pipeline`, `gsap-performance` |
| GSAP | `gsap-core`, `gsap-timeline`, `gsap-scrolltrigger`, `gsap-react`, `gsap-plugins`, `gsap-utils` |
| Visual / UI design (user-level, pre-existing) | `frontend-design`, `ui-ux-pro-max`, `ui-styling`, `design-system` |

### Precedence when skills disagree

1. Installed package versions and official docs win over any skill.
2. For three.js / R3F / Drei API details, `threejs-*` skills are authoritative (most current).
3. For GSAP, the official `gsap-*` skills are authoritative over GSAP guidance elsewhere (including `ui-ux-pro-max` presets).
4. Known outdated patterns in third-party skills:
   - `particles-gpu`: use R3F 9 style `<bufferAttribute attach="attributes-position" args={[positions, 3]} />`, not `count/array/itemSize` props.
   - `r3f-best-practices`: in React 19, pass `ref` as a regular prop and don't use `forwardRef`. Its rule IDs mostly have no backing file, so don't try to open missing rule files.
   - `particles-gpu` / `shader-noise` "File Structure" sections list helper files that don't exist. Write the code inline instead.

## Architecture

- Keep the 3D layer and the DOM layer separate. The `<Canvas>` lives in a `"use client"` component and is loaded with `next/dynamic` (`ssr: false`) behind a lightweight fallback. Server components hold content and SEO.
- Layout (blueprint §O.1): `app/` routes · `components/sections/` server-rendered scene content · `components/ui/` DOM UI · `components/canvas/` scene (`engine/`, `camera/`, `environment/`, `regions/`, `objects/`) · `shaders/` GLSL as TS template strings · `lib/animation/` GSAP and ScrollTrigger · `lib/procedural/` pure generators · `lib/content/` derived data, validation · `stores/` zustand · `data/` all content · `types/content.ts` schema · `config/` tokens, quality tiers, budgets, flags · `tests/unit`, `tests/e2e` · `public/models`, `public/textures` (optimized assets only).
- Portrait (width ÷ height ≤ 0.8, `sheet:` variant in `app/globals.css`, `SHEET` in `config/world.ts`): sections open with a window onto the scene and plates rise from 55 % of the height as bottom sheets; focus mode turns the focused article into the sheet. Off when the 3D view is (`html[data-scene3d="off"]`).
- One persistent fixed `<Canvas>` (`aria-hidden`) behind the document; scenes are regions along one flight path. GSAP's ticker is the single loop and drives R3F with `frameloop="never"` + `advance()`. Prove this in the Phase 2 spike; the fallback is in blueprint §D.2.
- One component per 3D object or effect, with typed props and no hidden globals. Procedural generators (galaxies, terrain, particle fields) are pure functions that take a seed and parameters and return typed arrays, so they can be tested outside React.
- Scene content comes from data (projects, sections). Don't hard-code it into meshes.
- State: zustand with selectors. Read transient or continuous values (scroll progress, pointer) inside `useFrame` via `getState()` or refs, never through React state.

## Content rules (approved 2026-12-09)

- All content lives in `data/*`, typed by `types/content.ts`. Each record carries `sources` (`1P`, `2P`, `TnP`, `SUM`, `user`) and `surfaces` (`universe`, `quick`). Missing values are the `TBD` constant, never invented. `tests/unit/content.test.ts` fails on a broken reference, a new TBD, or forbidden text (`FORBIDDEN_TEXT` in `lib/content/validate.ts`).
- Publish nothing that isn't verified in a resume or confirmed by the owner. Resume wording wins over the owner's earlier summary where they differ (role titles "Winter Intern"; Sciera "Contributed to the migration"; "Classically trained violinist, 10+ years").
- **Never publish:** phone number, date of birth, gender, photo, the on-campus (TnP) resume or anything from it beyond the facts already in `data/`, or other overly personal details (T-05). `resumes/` is git-ignored. The resume download will be a 1-page PDF without the phone number, supplied by the owner.
- **Excluded:** Docker, "embeddings", OCR in Megabot, AI editor tooling, "district-level" or any level claim for badminton, "professional violinist", the old "230+" LeetCode figure.
- **Included on the owner's confirmation:** Minor in Management (NIT Trichy), Next.js as a skill, badminton as a plain interest, the Annvaya RAG chatbot as the owner's own work, LeetCode 321 solved as of 2026-12-09 (manual value, always shown with its date).
- **Qualcomm:** "Interim Engineering Intern", June to August 2027, upcoming (owner, 2026-12-09). No bullets or tech until the owner shares what the role involves.
- **No availability line** on the site (owner's decision); the field was removed from the schema.
- **Resume download:** `public/resume/Abhinav-Anand-Resume.pdf` is the owner's 1-page resume with only the phone number removed. Regenerate it from the 1-page .docx the same way when the resume changes, and confirm the PDF text has no phone number before committing.
- **Megabot:** shown as the owner's work (Genworx.ai internship project), with no repository, demo, code or screenshots (`publicArtifacts: "none"`).
- **Leadership is in the MVP:** the Experience scene panel and Quick View both show the four roles; the owner targets tech + management roles (Head, Nittfest Marketing). Scene 7 adds them as a second arc of plates later.
- Class XII/X and Wildlife Ecology: Quick View only, no school names. Status ("In progress") is derived from end dates (`lib/content/dates.ts` `statusAt`), not hard-coded.
- The name renders in capitals with CSS (`uppercase`); the data holds "Abhinav Anand" so screen readers say the name.

## Approved product decisions (blueprint §T, all defaults unless noted)

- MVP scenes: Arrival, Education, Experience (+ leadership), Project Galaxy, Skills (lite), Contact. Stretch order: Beyond Technology, Achievements & Leadership, Origin.
- Quick View at `/quick`, canonical to `/`, first focusable element on every page, built in Phase 3.
- Visual direction "Spectral survey" (blueprint §K): palette in `config/tokens.ts`, annotation plates with leader lines, no glassmorphism or gradient washes. Typeface Hanken Grotesk (OFL, variable `wght` 100–900) via `next/font`; it replaced Geologica on 2026-12-10 because the owner found Geologica looked heavy.
- Tailwind v4 with tokens generated into `@theme`. Lenis for fine pointers only, native scroll on touch. Bloom + Vignette on the High tier only (Phase 9, `postprocessing` directly, `components/canvas/engine/PostEffects.tsx`); the composer renders like the screen, so keep every GLSL `pow()` base guarded (a unit test checks).
- GitHub: build-time fetch of a curated repo list with a committed snapshot fallback (`lib/integrations/github/`, `data/snapshots/github.json`). Run `npm run snapshot:github` and commit after changing `featuredRepos` or a project's repo link (a unit test fails otherwise). LeetCode: manual values only (its terms forbid scraping).
- Audio: **on by default** (owner, 2026-12-10; it was opt-in until then), with the Sound toggle to turn it off. Web Audio API with no library. Everything is synthesised (ambience, tones, plucked strings: `config/audio.ts`, `lib/audio/`), so there are no audio files. No `AudioContext` before a gesture: sound starts on the visitor's first click, tap or key press (scrolling does not count in browsers), with a "Sound starts on your first click" hint until then. The engine is a chunk loaded at that gesture. A saved choice of off is kept (settings v2; v1 saves are moved to on). Keep `config/audio.ts` out of the initial JS (the volume default lives in `stores/settings.ts` for that reason). A violin phrase recorded by the owner for Scene 8 is still to come.
- Hosting: Vercel. Domain: TBD. No analytics now. Test tooling: Vitest, Playwright, @axe-core/playwright (Phase 3), @lhci/cli (Phase 10). CI: `.github/workflows/ci.yml`.
- Security (Phase 10, `config/security.ts`): strict CSP except `script-src 'unsafe-inline'` (Next's streamed inline scripts; static pages rule out nonces). Everything loads from our own origin: adding any third-party script, font, image or API call means changing the CSP and `tests/e2e/security.spec.ts`.

## Animation rules

- Never `setState` inside `useFrame`. Mutate refs, uniforms and object transforms directly, and always scale by `delta`.
- GSAP drives three.js by tweening refs, uniforms or a plain proxy object (e.g. camera target / progress) that `useFrame` reads. Create tweens inside `useGSAP` (scoped, auto-cleanup), and register plugins once at module level on the client.
- Scroll storytelling: a single source of truth for scroll progress (ScrollTrigger `scrub`) mapped to named camera keyframes / timeline labels. Call `ScrollTrigger.refresh()` after the canvas and fonts settle.
- Camera moves: ease and damp them (no linear cuts), and keep them interruptible. Don't hijack native scroll in a way that breaks keyboard, trackpad or assistive tech.

## Performance budgets (targets, verify with r3f-perf / renderer.info)

- 60 fps on a mid-range laptop; ≥30 fps stable on mid-range phones.
- `dpr={[1, 2]}` max, lower on mobile. Use Drei `<PerformanceMonitor>` / `AdaptiveDpr` to degrade gracefully.
- Draw calls: aim for under ~100 on desktop. Instance or merge repeated meshes, share geometries and materials, and avoid per-object materials in loops.
- Particle counts and post-processing passes are tiered by device capability (high / medium / low). Mobile gets fewer particles, cheaper materials and no heavy post-processing.
- Assets: glTF via gltf-transform (Draco or meshopt), textures as KTX2/WebP, power-of-two sizes where it matters. Lazy-load heavy scene sections with Suspense and preload only what's next.
- Pause rendering (`frameloop="demand"` or a visibility check) when the canvas is offscreen or the tab is hidden. Dispose of manually created resources.
- Watch total JS. three/drei imports must be tree-shakable named imports.

## Accessibility & reduced motion

- All meaningful content and navigation exist in semantic DOM (headings, links, buttons, landmarks). The canvas is decorative (`aria-hidden`) unless it provides an equivalent accessible interaction.
- Full keyboard navigation with visible focus. 3D interactions have DOM equivalents.
- `prefers-reduced-motion`: use `gsap.matchMedia()` to disable scrubbed camera flights, parallax and auto-motion, replace them with fades or static compositions, and lower or stop the render loop.
- Provide a graceful fallback when WebGL is unavailable or context creation fails.
- Text contrast meets WCAG AA over any 3D background.

## Design bar

Premium, distinctive and intentional. Load `frontend-design` and `ui-ux-pro-max` before UI work. Type, color and spacing come from design tokens shared by the DOM and the shader uniforms where relevant. Responsive from 360px up, and the 3D composition (camera FOV/position, object scale) adapts to the viewport aspect ratio, not just the DOM layout.

## Code quality

- TypeScript strict, no `any` for three.js objects (use `THREE.Mesh`, `ShaderMaterial` uniforms typed).
- Small, composable components; magic numbers become named constants or config.
- Run `npm run check` before calling work done, and check visual changes in a browser.
- Work one phase at a time (blueprint §Q). Update `docs/PROGRESS.md` at the end of each phase, commit, then stop for the owner's go-ahead.
- Don't add dependencies without saying why. Prefer Drei/GSAP features over new libraries.
