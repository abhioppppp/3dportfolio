# Progress

Phase plan: `docs/BLUEPRINT.md` §Q. Approved decisions: `CLAUDE.md`.

| Phase | Status |
|---|---|
| 0. Decisions and content | Done 2026-12-09 (blueprint approved with changes) |
| 1. Scaffold and data layer | **Done 2026-12-09** |
| 2. 3D foundation spike | **Done in the lab 2026-12-09.** Real-device frame rates still to measure (your phone and laptop) |
| 3. Quick View, semantic DOM, a11y, SEO | **Done 2026-12-09.** Screen-reader (NVDA) pass and one budget decision still need you |
| 4. MVP scenes | **Done 2026-12-10.** Your visual review and real-device frame rates still needed |
| 5. GitHub and LeetCode | **Done 2026-12-10.** Shows no repositories until you choose them (see below) |
| 6. Mobile and tablet pass | **Done in emulation 2026-12-10.** Real phones and tablets, and the 10-minute thermal run, still need your devices |
| 7. Stretch scenes | **Done 2026-12-10.** About, Achievements and Beyond technology; your visual review still needed |
| 8. Audio | **Done 2026-12-10.** Synthesised; on by default since your follow-up the same day. Safari needs a real Mac or iPhone; the violin phrase waits for your recording |
| 9. Polish | **Done 2026-12-10, pending your visual review.** Bloom + Vignette on High, the route-reveal ending, the intro starts on the first frame, a shader NaN fix |
| 10. Production hardening | **Done 2026-12-10.** Security headers, poster stills, budgets, Lighthouse, CI, launch check. Not deployed: waiting for your yes, the domain and the open items below |

---

## Phase 1: Scaffold and data layer (done 2026-12-09)

### What exists now

| Area | Files |
|---|---|
| Project | Next.js 16.5 App Router, TypeScript 6.0 strict (`noUncheckedIndexedAccess`), Turbopack, ESLint 10 flat config, Tailwind v4, `.nvmrc` (Node 22) |
| Content schema | `types/content.ts` |
| Content | `data/` (profile and links, education with certifications and schooling, experience, leadership, projects, skills, achievements and interests, integrations, scenes, site: SEO, resume, audio, credits) |
| Derived data | `lib/content/dates.ts` (formatting, `statusAt` derives "In progress" from end dates), `lib/content/skills.ts` (skill usage and constellation links), `lib/content/validate.ts` (integrity, privacy and excluded-claims checks) |
| Design tokens | `config/tokens.ts` → `npm run tokens` → `styles/tokens.css` (Tailwind `@theme`) |
| Config tables | `config/quality.ts` (tiers §L.2), `config/budgets.ts` (§N.1), `config/features.ts` (flags, all off) |
| Pages | `app/layout.tsx` (Geologica via `next/font`, metadata), `app/page.tsx` (placeholder: name, tagline, MVP scene list; replaced in Phase 3) |
| Tests | `tests/unit/` (24 tests: content, dates, skills, tokens), `tests/e2e/smoke.spec.ts` (Playwright skeleton) |

### Verification

| Check | Result |
|---|---|
| `npm run typecheck` | Pass |
| `npm run lint` | Pass, 0 problems |
| `npm test` | 24 / 24 pass |
| `npm run build` | Pass; `/` prerendered as static |
| `npm run test:e2e` (desktop Chromium) | 1 / 1 pass |
| Browser check | Screenshots at 360 × 780 and 1440 × 900: Geologica loads, token colours apply, the display size scales, no overflow at 360 px |
| Contrast | Unit-tested against `void`: starlight, dust, corona, flare ≥ 4.5:1; blue-giant ≥ 3:1 |
| Release notes | Next 16.2 to 16.5 read. Relevant: create-next-app enables Cache Components by default since 16.4 (left off here); eslint-config-next supports ESLint 10 since 16.4 but still needs the TypeScript 6 compiler API |
| Font | Geologica: SIL OFL 1.1, designers Monokrom, Sindre Bremnes, Frode Helland; axes `wght` 100–900, `SHRP` 0–100, `CRSV` 0–1, `slnt` −12–0 (google/fonts METADATA.pb and next/font's data agree) |

### Differences from the blueprint

- **ESLint 10, not 9.** ESLint 9.39 is marked end-of-life on npm. With ESLint 10, npm prints `ERESOLVE overriding peer dependency` warnings for three plugins bundled by `eslint-config-next` because their declared ranges stop at 9. Next documents ESLint 10 support, and lint runs cleanly. Revisit when the plugins widen their ranges.
- **Fewer, grouped data files.** §O.3 listed one file per export. Related exports share a file (for example `data/site.ts` holds SEO, resume, audio and credits). `data/index.ts` re-exports everything.
- **No `displayName` field.** The name is stored once and rendered in capitals with CSS, so screen readers say the name instead of spelling it out.
- **`role` is optional on projects.** It appears only where a source states it (Annvaya). The other projects show no role line rather than an invented one.
- **Added `SUM` as a source tag** (your written summary), separate from `user` (your answers of 2026-12-09).
- **Config tables arrived early.** `config/quality.ts` and `config/budgets.ts` copy §L.2 and §N.1 now so later phases import them instead of retyping numbers.

### How I read your answers (please correct any of these)

1. **T-05:** the site never shows your phone number, date of birth, gender, photo or the on-campus (TnP) resume. Facts that also appear in the TnP resume (for example HTML/CSS, Postman, Excel) stay in the data, because they are in your summary or you approved them in §C. No personal details from it are used. Tell me if you want TnP-only facts removed as well (that would affect Excel).
2. **Marketplace Web Application** stays in the galaxy. It is in the 2-page resume.
3. **Badminton** appears as "Plays badminton.", with no level claimed. Say if you want different wording.
4. **Megabot** is shown as your work, with the full description, the Genworx.ai link and no repository, demo or screenshots.
5. **Statuses:** Annvaya, Cinema Demand, Smart MCQ, Marketplace and Trekking are "complete" (the resumes use the past tense). Megabot and Genworx are "in progress".

### Launch blockers (your input needed; tracked as `TBD` and enforced by a test)

The bio was approved on 2026-12-09 (`bioApproved: true`), so only the domain remains.

| Item | Where |
|---|---|
| Domain | `data/site.ts` `seo.siteUrl` |

Needed later, not blocking: featured GitHub repos (see Phase 5), the current LeetCode count and date before launch, an optional change of the auto-generated LeetCode username, and a violin recording for Scene 8 (Phase 8).

### Notes

- `resumes/` is git-ignored because the files hold your phone number, and the TnP one your date of birth and photo.
- `.github/modernize/` appeared during this session. An editor extension (GitHub Copilot "modernize" agent hooks) created it. It has its own `.gitignore` and is excluded from lint. It was left untouched.
- Playwright's Chromium is installed in the local user profile. CI will need `npx playwright install chromium`.

### Updates after Phase 1 (2026-12-09, your follow-up messages)

- **Projects you didn't build:** every mention is removed from the code, data, docs and git history. They never appeared in site content.
- **Qualcomm:** added as the newest experience entry: "Interim Engineering Intern", June to August 2027, status `upcoming` (a new status, derived from the start date). No bullets or tech until you share what the role involves. The Experience scene gets a signal beacon for it (Phase 4). The draft bio now mentions it.
- **IIT Madras BS:** 2024 – 2028 (expected).
- **Location:** "Chennai, India (studying in Tiruchirappalli)".
- **Availability:** not shown on the site, at your request. The field is removed from the schema.
- **Resume download:** `public/resume/Abhinav-Anand-Resume.pdf` is your 1-page resume with only the phone number removed. The .docx was edited (one text run) and exported with Word. Checks: 1 page, 107 KB, extracted text has no 10-digit number, LinkedIn, GitHub and LeetCode links intact, layout unchanged. If you edit your resume, regenerate the PDF the same way.
- Tests: 28 / 28 pass, plus typecheck, lint and build.

### Known issue: intermittent unit-test failure (resolved in Phase 10)

**Cause found 2026-12-10:** it happens whenever Vitest starts from a working directory whose drive letter is lowercase (`d:\3dportfolio`, how VS Code and Git Bash open the project). Vitest then loads its own module under two file URLs. `vitest.config.ts` now normalises the drive letter before workers start; 3 of 3 full runs from `d:` pass, where every run failed before. The history below is kept for reference.


About 1 in 6 Vitest runs fails before any test runs: every file reports `TypeError: Cannot read properties of undefined (reading 'config')` at its first `describe`. It never produced a wrong result, and a plain rerun passes. It is not caused by the code: the committed Phase 1 state failed the same way. It seems to follow larger file changes or idle gaps, but I couldn't reproduce it on demand, and turning off Vitest 5's file module cache (`fsModuleCache`) did not prevent it. **Workaround:** rerun; if it keeps failing, delete `node_modules/.vitest-cache`. Revisit with a Vitest patch release, or move to Vitest 4, if it gets worse.

---

## Phase 2: 3D foundation spike (done in the lab 2026-12-09)

### What exists now

| Area | Files |
|---|---|
| Dependencies | three / @types/three ~0.187.0, @react-three/fiber ~9.8.2, @react-three/drei ~10.7.9, gsap ~3.15.1, @gsap/react ~2.1.2, lenis ~1.3.30, zustand ~5.1.0 |
| Canvas host | `components/canvas/CanvasHost.tsx`: capability checks after mount, void poster, `next/dynamic` (`ssr: false`), error boundary, 12 s ready timeout, status notice with one action (Load / Restore / Retry) |
| Canvas root | `components/canvas/Experience.tsx`: `frameloop="never"`, tier DPR range, context-loss handling, debug stats |
| Single loop | `engine/TickerBridge.tsx` (GSAP ticker → render gate → R3F `advance`), `engine/renderGate.ts` (awake while the camera moves or for `idleSleepMs` after input; blocks for context loss and static) |
| Quality | `lib/quality/tier.ts` (pure initial guess, `stepDown`), `lib/quality/capabilities.ts` (WebGL2 probe with `failIfMajorPerformanceCaveat`, signals), `engine/QualityMonitor.tsx` (drei PerformanceMonitor: DPR first, then tier, then static), `stores/env.ts` |
| Camera | `lib/animation/cameraRig.ts` (the mutable source of truth), `camera/path.ts` (Catmull-Rom through keyframes, landscape/portrait blend, horizontal-FOV preservation), `camera/CameraRig.tsx` (damped by delta, pointer parallax ≤ 3°, snap under reduced motion), `camera/IntroController.tsx` (6 s push-in, any input ends it) |
| Scroll | `components/ui/SmoothScroll.tsx` (Lenis, fine pointers only, prioritised on the ticker), `components/ui/JourneyScroll.tsx` (one scrubbed ScrollTrigger → master timeline with a label per scene; reduced motion cuts per section), `lib/animation/journey.ts` (pure segment maths). Both load after hydration via `ScrollIslands.tsx` |
| Starfield | `lib/procedural/starfield.ts` (pure, seeded, spectral colours from tokens, power-law sizes, a tilted density band), `shaders/stars.ts`, `environment/Starfield.tsx` (fixed near shell for parallax + camera-following far shell, one draw call each) |
| Data | `Scene.camera` (landscape, portrait, optional `introFrom`) with keyframes for Arrival and Education; `config/world.ts` holds camera, engine and starfield constants |
| Tests | Unit: 67 (adds generators, tier guess, camera path and framing, journey segments, render gate). E2E: 16 (desktop + mobile): software GL stays static, no-WebGL fallback, first frame and budgets, scroll drives the camera, context loss → Restore 3D, Save-Data deferral, reduced motion |

### Exit criteria

| Criterion | Result |
|---|---|
| `advance()` time units (R3F 9.8.2) | **Seconds**, confirmed in the source: in `never` mode `delta = timestamp - clock.elapsedTime`. The bridge advances R3F's own clock by the ticker delta clamped to 1/15 s, so sleeps and tab switches never produce a jump. |
| Loop ownership (§D.2) | **Confirmed; the fallback is not needed.** Order within one tick: Lenis (prioritised) → GSAP tweens and the scrubbed timeline → R3F `advance`. The camera reads this frame's scroll progress. |
| One rAF | **One working loop**, plus an empty keep-alive: ScrollTrigger runs `_rafBugFix` (`return _enabled && requestAnimationFrame(_rafBugFix)`), which GSAP documents as keeping repaints consistent in some browsers. Measured: about 126 rAF registrations a second at 60 Hz, 62 from the GSAP ticker and 62 from that keep-alive. It does no work per frame. Removing it would mean patching ScrollTrigger, so it stays. **Please confirm in the DevTools Performance panel on your machine.** |
| 60 fps desktop | Headless Chromium with the GPU (ANGLE D3D11) on this machine: 60.5 frames drawn a second during the intro (= the refresh rate), 2 draw calls, 30 000 points, 1 shader program. First 3D frame at 737 ms (local server). The tier guess chose **Medium** here. |
| ≥ 30 fps mid-range phone | **Not measured on a real phone.** Pixel-sized emulation (390 × 844 at 3×, touch) picks Low: 12 000 points, DPR 1.25, native scroll (no Lenis). Needs your phone (§N.3). |
| Poster fallback | Works: software-only GL, no WebGL, Save-Data, engine error and context loss all leave the readable page with a status line. The poster is the plain void field until the Arrival still exists (Phase 4). |
| Idle sleep | 0 frames drawn over 1.5 s once the camera settles and input stops; the ticker keeps running for DOM animation. Reduced motion draws only on change. |
| Context loss (`WEBGL_lose_context`) | "Restore 3D" appears and remounts the canvas; a second loss keeps the page static for the visit. |

### Bundle sizes (gzip, production build)

| Chunk | Size | Budget (§N.1) |
|---|---|---|
| Experience (three, R3F, drei PerformanceMonitor, scene code) | 240 KB | ≤ 300 KB ✔ |
| GSAP + ScrollTrigger (after hydration) | 44 KB | part of the route budget |
| Lenis (after hydration) | 6 KB | part of the route budget |
| **Route `/` initial JS** | **177 KB** | **≤ 170 KB ✘** |

**Budget (resolved 2026-12-09):** the Next 16.5 + React 19.3 framework chunks alone come to about 172 KB, before any of our code, so the 170 KB budget could not be met. GSAP, ScrollTrigger and Lenis now load after hydration, which took the initial JS from 229 KB to 177 KB. You approved raising `JS_BUDGETS_KB.routeInitial` to 185 KB.

### Differences from the blueprint

- **PerformanceMonitor runs only while the gate draws continuously.** It samples inside `useFrame`, so time spent asleep would read as a low frame rate and trigger false declines. It also starts 1.5 s after the first frame (shader warm-up) and is off under reduced motion. Its callbacks run inside `useFrame`, so decisions are applied in a microtask (CLAUDE.md: no state updates inside `useFrame`). Flip-flops are counted across remounts; three lock the setting.
- **Idle sleep freezes the twinkle.** §L.7 calls idle sleep the largest battery saver, so ambient motion does not keep the gate awake. Any input wakes it, and the twinkle continues from where it stopped.
- **The GSAP and Lenis chunks load after hydration**, not with the route (see the budget above). Scrolling before they arrive is native; the camera catches up through damping.
- **`?gl=any`** lets software GL through the capability check. It exists for headless tests and debugging, and is harmless in production.
- **`?debug=1`** (always on in development) logs `renderer.info` every 5 s and exposes `window.__portfolioEngine.snapshot()` for tests.
- **Not used: drei `StatsGl`.** Its `stats-gl` dependency bundles its own `three@0.170`. Use the debug log or DevTools instead.
- **Antialias is fixed when the context is created.** A mid-session step from Medium to Low keeps antialias on.
- **Not yet:** half-rate ambient animation on Low (§L.7), an "offscreen" gate reason (the canvas is fixed, so it never leaves the viewport), and a Quick View link in the notice (`/quick` arrives in Phase 3). Section heights use `min-height`, so long content can shift the flight timing slightly; Phase 4 can measure real section offsets.
- **Camera keyframes are spike values** around an empty origin. They get tuned against the Core and the Education bodies in Phase 4.

### Still needed from you

1. **Your hardware:** run `npm run build && npm run start`, open `http://localhost:3000/?debug=1` on your laptop and, on the same network, your phone. Check (a) the DevTools Performance panel shows the ticker as the only working loop, and (b) the console's `[engine] … fps drawn` line holds 60 on the laptop and ≥ 30 on the phone while scrolling.
2. ~~The route JS budget decision above~~ (raised to 185 KB, 2026-12-09).

### Known issue (again)

The Vitest "reading 'config'" failure hit twice in a row after this phase's file changes; deleting `node_modules/.vitest-cache` fixed it at once.

---

## Phase 3: Quick View, semantic DOM, accessibility and SEO (done 2026-12-09)

### What exists now

| Area | Files |
|---|---|
| Home page | `app/page.tsx`: one semantic section per MVP scene, in journey order, over the canvas. `components/sections/SceneSection.tsx` (section, plate, "Describe this scene") and `components/sections/scenes.tsx` (Arrival, Education, Experience + Leadership, Projects, Skills, Contact) |
| Shared content | `components/content/blocks.tsx` and `primitives.tsx`: one set of blocks renders `/` and `/quick`, so both always say the same thing. `lib/content/format.ts` (day format, surface filter, the "code and demo are not public" note) |
| Quick View | `app/quick/page.tsx`: every fact on one page, including the Quick-View-only content (school results, Wildlife Ecology, achievements, LeetCode with its date, interests). Imports no three.js, GSAP or Lenis. Prints as a black-on-white document with link URLs written out |
| HUD | `components/layout/SiteHeader.tsx` (first Tab: "Quick view" on `/`, "3D view" on `/quick`; second Tab: "Skip to content"), `components/ui/JourneyNav.tsx` (desktop route map with `aria-current="location"`; small-screen scene bar with previous/next and a scene list), `components/ui/SettingsMenu.tsx` (Motion: system/reduced; 3D quality: Auto/High/Medium/Low/Off), `components/layout/SiteFooter.tsx` (credits) |
| Focus and announcements | `lib/animation/scroll.ts` (`scrollToScene`: Lenis or native scroll, instant under reduced motion, then focus moves to the scene heading and the URL hash updates), `lib/a11y/announce.ts` (one polite live region in `app/layout.tsx`; explicit changes only) |
| Reduced motion | `components/ui/MotionSync.tsx` combines the system setting with the Settings choice and writes `html[data-motion]`, which CSS, `gsap.matchMedia` and the engine all read. `stores/settings.ts` persists Settings in localStorage |
| Scroll → camera | `lib/animation/journey.ts` now measures the real section positions on every ScrollTrigger refresh (this resolves the Phase 2 note about long content shifting flight timing). Scenes without camera keyframes hold the previous keyframe |
| SEO | `lib/seo.ts` (pure builders), `app/layout.tsx` metadata (Open Graph and Twitter basics), ProfilePage + Person JSON-LD on `/`, `app/sitemap.ts`, `app/robots.ts`, `app/icon.svg` |
| Errors | `app/not-found.tsx`, `app/error.tsx`, `app/global-error.tsx`: plain text and a way to the quick view |
| Tests | Unit: 83 (adds journey measurement, formatting, SEO builders). E2E: 51 pass, 3 skipped by design (54 across desktop and mobile): axe on `/` (3D, reduced motion, no WebGL) and `/quick`, Tab order and skip link, route map and scene-bar jumps move focus, Settings (Reduced applies at once; Off removes the canvas and persists), `/quick` loads no 3D or GSAP code, resume PDF, robots, JSON-LD, 404 |

### Exit criteria (§Q Phase 3)

| Criterion | Result |
|---|---|
| Read everything and download the resume with WebGL disabled | Yes. Without WebGL, `/` shows every MVP section with a short notice and a link to the quick view; `/quick` never needs WebGL. The resume link downloads the 1-page PDF |
| Zero axe violations | Yes, WCAG 2.0–2.2 A/AA tags, on `/` in all three modes and `/quick`, desktop and mobile. axe found one real problem on the way: the email link showed the address but was named "Email Abhinav Anand" (WCAG 2.5.3, label in name). Fixed |
| Lighthouse on `/quick` | Accessibility **100**, SEO **100** (mobile and desktop). Best practices 96, because there was no favicon; `app/icon.svg` now fixes that. Performance 99 desktop, 82 mobile: simulated slow-4G total blocking time is 630 ms, almost all of it framework hydration. One-off run with `npx lighthouse@12` and Playwright's Chromium; nothing was added to the project |
| Keyboard-only run | Automated: Tab order, skip link, route map, scene bar, Settings (Esc returns focus) and "Enter the universe" / "Back to the start". A full manual pass is still worth doing once Phase 4 adds the object buttons |
| NVDA pass | **Not done.** It needs a person listening; please run it (steps below) |

### Bundle sizes (gzip level 9, initial scripts in the prerendered HTML)

| Page | Size | Budget |
|---|---|---|
| `/` | **182 KB** | ≤ 185 KB ✔ |
| `/quick` | **174 KB** | ≤ 50 KB ✘ (see the decision below) |

Two changes brought `/` under budget. First, a client island imported `headingId` from a module that also imports the scene data, so the scenes' text shipped to the browser; it now lives in `lib/content/ids.ts`. Second, `next/link` shipped on every page (3 KB) only because the root 404 page used it. Links between `/` and `/quick` are now plain links: Quick View should load as its own document, without the 3D app's state.

**Decision needed (budget):** `JS_BUDGETS_KB.quickTotal` is 50 KB, but the Next + React runtime that every App Router page loads is about 173 KB. Quick View adds almost nothing on top of it: its own code is the copy-email button. A 50 KB page would mean serving `/quick` as hand-built static HTML outside the App Router. That is possible, but it duplicates the rendering path that keeps both pages saying the same thing. I recommend **setting `quickTotal` to 180 KB** (runtime plus 5 KB) and keeping the hard guarantee the e2e test already enforces: no three.js, GSAP or Lenis on `/quick`. It stays at 50 KB until you decide.

### Differences from the blueprint

- **HUD surfaces are opaque.** The header, the scene bar, its list, the Settings panel and the engine notice use solid `void`. At 95 % opacity, text scrolling underneath still showed through. Plates keep the 82 % scrim, because they sit over the 3D scene, not over text.
- **The engine notice moved.** On desktop it sits under the route map in the left gutter; on small screens it sits above the scene bar and under its list. "This device cannot show the 3D view" and "The 3D view is off" can be dismissed, because they last the whole visit.
- **"Describe this scene" is hidden until the scene's 3D region exists** (`builtRegions` in `lib/content/journey.ts`, empty until Phase 4), so it never describes objects that are not on screen yet.
- **Settings has no Sound control yet.** It arrives with audio in Phase 8.
- **Achievements, interests and the LeetCode line are in Quick View only for now.** On `/` they belong to the stretch scenes (Phase 7).
- **No canonical URLs, sitemap entries, JSON-LD `url` or `og:url` until the domain is known.** The builders take the URL as a parameter and are tested with a fake one, so setting `seo.siteUrl` turns them all on. The Open Graph image (§M.3) is captured from the Arrival scene, so it comes in Phase 4.
- **E2E runs on port 3210** (`E2E_PORT` overrides it). On 3000 Playwright would silently reuse whatever server is running there, and could test an old build. Reduced motion and no-WebGL are covered inside the specs, not as separate Playwright projects.
- **Dependency added:** `@axe-core/playwright ~4.14.1` (dev only, pre-approved for this phase).

### Fixed along the way

- **Turning the 3D view off, or changing quality, was reported as a graphics-driver crash.** Unmounting the canvas makes three.js release its context on purpose, and the context-loss listener counted that as a loss. Two quality changes would have disabled the 3D view for the visit. The listener is now removed before the canvas unmounts, and losses only count while the engine is meant to run.

### Still needed from you

1. **The Quick View JS budget** decision above.
2. **An NVDA pass** (about 10 minutes): with NVDA running in Firefox or Chrome, open `/`, press H to move through the headings and D through the landmarks, use the route map, change a Setting (you should hear it announced), then open `/quick` and read through it. Tell me anything that sounds wrong or confusing.
3. **The domain** (still the only launch blocker).

### Notes

- Two old preview servers from earlier in this session may still be listening on ports 3000 and 3100 (`next start`, process ids 15924 and 6072). I wasn't allowed to stop them. Close them with `Stop-Process -Id 15924,6072`, or restart the computer. `npm run start` needs port 3000 free.
- The Vitest "reading 'config'" failure came back during this phase: three failed runs in a row, then it passed without any change. The workaround is unchanged.

---

## Phase 4: MVP scenes (done 2026-12-10)

### What exists now

| Area | Files |
|---|---|
| Regions (one lazy chunk each, Arrival in the engine chunk) | `components/canvas/regions/` (`Region` compiles with `compileAsync`, then fades in through one shared `uFade`) |
| Arrival | Core rings with crossing glows, two distant galaxies, a nebula wash (live FBM on High, baked once to a texture on Medium/Low) |
| Education | NIT Trichy as a ringed planet; IIT Madras as a lattice world with diploma moons, a dashed BSc orbit and certification satellites |
| Experience | Four stations on a route, oldest first: observation station (Assure), 112-module lattice with 4 lit core modules (Sciera), agent hub with data streams (Genworx), pulsing beacon (Qualcomm, no detail beyond the role) |
| Project Galaxy | A spiral galaxy, one planet per project on its arms (most recent nearest the core), each shaped by its `visual` data; all satellites in one instanced draw call |
| Skills (lite) | One constellation per category; star size = number of records that list the skill; links = skills used together |
| Contact | Relay mast with four dishes; links marked `data-relay` send a pulse |
| Shared objects and shaders | `components/canvas/objects/`, `shaders/` (planet, atmosphere, rings, points, satellites, solids, lines, nebula, noise) |
| Pure generators (tested) | `lib/procedural/galaxy.ts`, `orbits.ts`, `constellations.ts`, `structures.ts`; positions in `lib/world/layout.ts`, mounting in `lib/world/regions.ts` |
| Focus mode | `stores/focus.ts`, `components/canvas/camera/FocusController.tsx` + `focus.ts`, `components/ui/FocusButton.tsx`, `FocusLayer.tsx` (leader line, brackets, hover label, Previous / Next / Back bar) |
| Camera | Scenes can have waypoints (`SceneCamera.waypoints`): Experience and Projects have two stops each; the scroll range splits evenly between them |

### Exit criteria (§Q Phase 4)

| Check | Result |
|---|---|
| Full scroll journey through the six MVP scenes | ✔ Screenshots of every keyframe, landscape (1440×900) and portrait (390×844), checked by eye |
| Focus on every object | ✔ e2e: each of the 12 Focus buttons (2 education, 4 experience, 6 projects) frames its object by keyboard and Esc releases it; Previous / Next / Back tested |
| Per-region GPU budgets | ✔ e2e on every region; measured on a real GPU (Medium tier): at most 44 draw calls, 124,700 points, 77,500 triangles (budgets 80 / 130,000 / 300,000) |
| Generator unit tests | ✔ `tests/unit/world.test.ts` (25 tests), plus waypoint journey tests |
| Bundle sizes (gzip level 9) | ✔ route `/` initial 183.6 KB (≤ 185), engine chunks about 273 KB (≤ 300), region chunks 2.5 to 8.1 KB (≤ 40) |
| `npm run check`, `npm run test:e2e` | ✔ 109 unit tests; 59 e2e passed, 3 skipped (as before) |

### Differences from the blueprint

- **No three.js lights.** Every material is a custom shader that reads its region's key-light direction (galaxy planets are lit from the core). Cheaper, and the "spectral survey" look stays consistent.
- **Level of detail by tier, not drei `<Detailed>`.** Planets use one shared sphere per tier (96×64 / 64×40 / 40×24) and drop a noise octave per step.
- **Camera keyframes come from a framing solver**, not hand-placed poses: each pose keeps a chosen view direction and is solved so the region's objects fill the space right of the plate (landscape) or the upper screen (portrait).
- **Galaxy point counts lowered** to 190k / 94k / 37k (from 200k / 100k / 40k) so starfield + galaxy + glows fit each tier's point budget. Colour exposure scales with the count, so all tiers look alike.
- **Focus buttons sit in each record's article** (top right, "Focus on …"), rather than in a separate object list.
- **The Arrival nebula is baked once on Medium and Low** instead of drawn live.

### Fixed along the way

- **R3F 9.8 copies uniforms passed as a prop**, which silently cut the shared `uFade` / `uTime` / highlight references (objects drew black). Uniforms now go in as constructor args (`args={[{ uniforms }]}`); a comment in `shaders/shared.ts` says why.
- A `useFrame` with positive priority turns off R3F's own render; the focus overlay runs at the default priority.
- The focus bar's Previous / Next had a stray space in their accessible names ("Next : …"); they now use `aria-label`s that start with the visible word.

### Still needed from you

1. **Look through the journey** (`npm run build && npm run start`) and tell me what to change in the scenes: compositions, colours, how literal each project's planet should be.
2. Real-device frame rates (from Phase 2), now with the full scenes.
3. The NVDA pass (from Phase 3), now including the Focus buttons and the focus bar.
4. The `/quick` budget decision (from Phase 3) is still open.

### Notes

- Debug handle (`?debug=1`): `window.__portfolioEngine.snapshot()` now also reports mounted regions with their fade and the focus state, and `.scene` exposes the scene graph.
- Headless e2e runs on SwiftShader at a few frames per second, so camera-settle waits are long; budgets there count work, not speed.

---

## Phase 5: GitHub and LeetCode (done 2026-12-10)

### What exists now

| Area | Files |
|---|---|
| Model and parsing (pure) | `lib/integrations/github/model.ts`: `RepoDetails`, the repos to read (`featuredRepos` first, then any project's github.com repo link), and parsing that checks every field: https-only homepages, capped one-line text, topic format, real dates. Missing or malformed fields fall back to the snapshot one field at a time (§H.3) |
| Fetching | `lib/integrations/github/fetch.ts`: `GET /repos/{owner}/{repo}` with the API version header and an optional token; 8 s timeout. Never throws: rate limits (403 with no requests left, `Retry-After`, 429), 404, server errors, network failures and timeouts each become an outcome, and `resolveRepos` answers from the snapshot. After a rate-limit answer it makes no more requests. A repo GitHub reports missing is left out, so no dead links |
| Next integration | `lib/integrations/github/server.ts`: `getGithubRepos()` (React `cache`, one result per render), `fetch` with `next.revalidate` = 1 day. `/` and `/quick` export `revalidate = 86400`, so both stay static and refresh daily |
| Snapshot | `data/snapshots/github.json` (committed; empty for now), `scripts/snapshot-github.ts` → `npm run snapshot:github`. Unlike the build it is strict: if any repo fails, it writes nothing and exits 1 |
| Display | `components/content/github.tsx`: a project with a GitHub repo link gets a signal line on its plate (static diamond beacon, language, last push, "Repository details as of …"); Quick View gets a "Repositories" list of the featured repos (name, description, language, topics, website, as-of date). Both show only the fields `integrations.github.fields` lists; stars only with `showStars`. Server-rendered: visitors' browsers never contact GitHub |
| LeetCode | `LeetcodeLine` also renders the difficulty split, contest rating and badges once they are filled in (§H.4). Validation: `asOf` must be a real `YYYY-MM-DD` day, `solved` a whole number, and easy + medium + hard must equal `solved` |
| Validation | `lib/content/validate.ts`: `featuredRepos` names are `owner/repo` with no duplicates, the GitHub profile URL matches the username, and project repo links are repository URLs. `FORBIDDEN_TEXT` moved to `lib/content/forbidden.ts` (no imports), so repository text goes through the same rules as the content: a description that says "Docker" is not published, and neither is a `docker` topic |
| Settings | `.env.example`: `GITHUB_TOKEN` (optional, read-only, server-side only), `GITHUB_FETCH=off` (snapshot only). Playwright's build sets `GITHUB_FETCH=off`, so e2e never depends on GitHub |
| Tests | Unit: 138 (adds `github.test.ts` and `github-render.test.tsx`: parsing, per-field fallback, forbidden text, https-only homepages, rate limits (primary and secondary), timeout, network blocked, 404, offline mode, the committed snapshot covering every shown repo, rendering and dates). E2E: 61 passed, 3 skipped (adds: every GitHub block on either page carries its date) |

### Exit criteria (§Q Phase 5)

| Check | Result |
|---|---|
| Build with the network blocked uses the snapshot | ✔ Tested end to end with real data, temporarily featuring your two public repos: `GITHUB_API_URL=http://127.0.0.1:9 npm run build` passed, logged `[github] …: fetch failed; using the snapshot.` and the page showed the snapshot's date. Also unit-tested (network error, timeout, offline mode) |
| Rate-limit response handled | ✔ Unit-tested: primary limit (403, `x-ratelimit-remaining: 0`), secondary limit (`Retry-After`) and 429 all switch to the snapshot and stop further requests |
| Build never fails on GitHub errors | ✔ Every failure path ends in the snapshot or in leaving that repo out; the snapshot file itself is read defensively (damaged entries are dropped) |
| "As of" dates shown | ✔ Each project signal line and the repository list ("Repository details as of …", the oldest date when live and snapshot entries mix); LeetCode ("as of 9 Dec 2026"). Checked in a browser at 1440 px and 360 px with the live build, then reverted |
| `npm run check`, `npm run test:e2e` | ✔ |
| Bundle sizes (gzip level 9) | Unchanged: `/` 183.6 KB (≤ 185), `/quick` 173.7 KB. The GitHub code runs only on the server |

### Differences from the blueprint

- **Cache Components stay off.** §H.3 suggested `"use cache"`. Next 16.5's previous caching model (`fetch` with `next.revalidate` plus a route `revalidate`) gives the same daily refresh without changing how every page renders. A side benefit: date-derived statuses ("In progress", "Upcoming") now update daily without a redeploy.
- **No `GET /users/{username}` call.** Nothing on the site uses the profile's numbers (followers and stars are off by design), so the build makes one request per repo and nothing else.
- **Project repos are read automatically.** A project's `links.repo` on github.com is fetched even if it is not in `featuredRepos`; `featuredRepos` controls only the Quick View list (and, in Phase 7, the beacons on the Achievements ring).
- **"Updated" means the last push** (`pushed_at`). GitHub's `updated_at` also changes when someone stars the repo.
- **The beacon on a plate is a static DOM marker**, not a 3D object. The plates are DOM, and the global reduced-motion reset would make a looping pulse flicker. The 3D beacons belong to the Achievements ring (Phase 7).
- **LeetCode on `/`** stays as decided in Phase 3: Quick View only until the Achievements scene (Phase 7).

### Still needed from you

1. **Which repositories to show.** Your GitHub account has two public repos today: `placed` (empty: no description, language or code) and a fork of `first-contributions`. Neither represents your projects, so `featuredRepos` stays empty and nothing GitHub-related appears on the site yet. If you publish any of Annvaya, Cinema Demand, Smart MCQ, Marketplace or Trekking (their `publicArtifacts` allows it), tell me the repo names. I will add them to the project links and `featuredRepos`, run `npm run snapshot:github`, and commit. Megabot stays without a repo (C-09).
2. Optional: a read-only `GITHUB_TOKEN` in the Vercel project settings (Phase 10). It is not needed for a handful of repos.
3. Still open from earlier phases: the Phase 4 visual review, real-device frame rates, the NVDA pass, the `/quick` budget decision, and the domain.

### Notes

- The Vitest "reading 'config'" failure hit twice in a row at the start of this phase (once right after clearing `node_modules/.vitest-cache`), then passed on every later run without changes.

---

## Phase 6: Mobile and tablet pass (done in emulation 2026-12-10)

### What changed

| Area | Files |
|---|---|
| Portrait composition (§L.1, §L.4) | `app/globals.css` adds a `sheet:` variant: width ÷ height ≤ 0.8 (where the camera's portrait framing passes its midpoint) while a 3D view can show. Each scene section then opens with a window onto its scene (`sheet:pt-[55svh]` in `SceneSection`): the camera reaches the keyframe as the section's top meets the viewport's, with the hero in the upper 55 % and the plate rising from the sheet line like a bottom sheet. The plate's edge moves to its top, facing the object above. `SHEET` in `config/world.ts` mirrors the query and the 55 % |
| Arrival (§L.8) | Title below the Core: the portrait keyframe is tilted down about 11° so the Core sits in the top quarter, and the name starts at 44 % of the height |
| No 3D, no windows | `CanvasHost` sets `html[data-scene3d="off"]` when the 3D view is unsupported or turned off; the page then keeps its plain layout instead of opening windows onto an empty sky |
| Focus mode in portrait | `FocusController`: the focused record's article moves to the sheet line, whatever started focus (including its own Focus button); the rest of the plates fade out (`visibility`, so hidden text also leaves the Tab order and the accessibility tree until focus is released); the leader line runs up from the sheet's top edge to the object. You can scroll down through the whole article before focus lets go; scrolling up 15 % still releases it |
| Keeping your place | `lib/animation/anchor.ts` (pure, tested) + `JourneyScroll`: when the width changes (a phone or tablet rotating), the page returns to the same section and the same share of the way through it. The journey also re-measures whenever its height really changes (the windows closing, "Describe this scene" opening), not only on resize |
| Touch (§L.5) | A tap on an object must also last under 300 ms for touch and pen (`FOCUS.tapMaxMs`), so a finger resting before a scroll never selects anything. The pointer type is read on pointerdown, because some browsers send `click` without one |
| Phone rows (§K.6) | Below 768 px, primary actions ("Enter the universe", "Download resume") are full-width rows, and the profile links on Arrival and Contact become a stack of full-width rows |
| Tests | Unit: 142 (adds the anchor maths). E2E: 68 passed, 10 skipped (adds `mobile.spec.ts`: every control ≥ 44 × 44 px on `/` and `/quick`; no horizontal overflow at 360 px; plates start at the sheet line in portrait; no windows without a 3D view; focus sheet placement, hiding and Esc; reading a long record keeps focus; rotation keeps the place, both ways) |

### Exit criteria (§Q Phase 6)

| Criterion | Result |
|---|---|
| ≥ 30 fps sustained on a mid-range phone | **Not measured.** Needs your phone (below). Emulation (412 × 915, touch) picks Low: 12 000 stars, 37 000 galaxy points, DPR ≤ 1.25 |
| No gesture conflicts | ✔ By design and checked: scrolling is native on touch (no Lenis); the canvas never captures touches (events are read from `document.body`, the canvas layer has `pointer-events: none`), so vertical and horizontal pans and pinch-zoom all stay the browser's; no drag-to-orbit on touch; pinch-zoom is not disabled in the viewport settings. Taps must be short and still |
| All touch targets ≥ 44 px | ✔ e2e on `/` and `/quick` at phone width. The audit found none smaller before this phase (only the visually hidden skip link, which grows when focused) |
| 360 px width | ✔ e2e: no horizontal overflow on either page |
| Rotation | ✔ e2e, portrait → landscape → portrait; camera framing already blends between portrait and landscape keyframes (Phase 2) |
| Thermal run (10 minutes on a phone) | **Not done.** Needs your phone. A sustained drop already steps quality down: the frame-rate monitor samples whenever the scene is drawing, lowers the DPR first, then the tier, then pauses 3D (§L.3, §L.7) |
| Bundle sizes (gzip level 9) | ✔ `/` 183.7 KB (≤ 185), `/quick` 173.7 KB (unchanged) |

Checked by eye in emulation: every keyframe at 390 × 844 and 820 × 1180 (portrait) and 1180 × 820 (landscape tablet, which uses the desktop layout with Medium and touch rules, as §L.6 says), plus focus mode on a phone.

### Differences from the blueprint

- **Portrait tablets use bottom sheets too**, not side plates (§L.6). At 820 × 1180 the portrait keyframes put the hero in the upper part of the screen, so a side plate would cover it; the sheet keeps both visible.
- **Second camera stops in portrait arrive under the plate.** Experience and Projects have two stops each; in portrait the second comes while you are reading the plate, so it shows through the scrim rather than in a window. A per-record window (one station or planet per screen, §L.8) is possible but changes the pacing; I left it for your review.
- **Not built (§L.8):** Skills one category at a time, and Experience one station per screen. In emulation the full constellation field and the two-station view read clearly above the sheet, so I'd rather decide these with you after you've seen them on a phone. Also not built: the optional horizontal swipe between objects in focus mode; Previous and Next do it.
- **No `touch-action: pan-y` wrapper.** It isn't needed: the canvas layer never receives touches, so nothing can turn a swipe into a 3D gesture.
- **Half-rate ambient animation on Low (§L.7) is dropped.** Idle sleep (Phase 2) already stops drawing when nothing is moving, so ambient motion never keeps a phone busy on its own.
- **The focus bar overlaps the bottom of a sheet article** until you scroll a little. The bar sits above the scene bar; both stay for one-handed reach.

### Still needed from you

1. **Your phone (≈ 15 minutes).** `npm run build && npm run start`, then open `http://<your computer's LAN address>:3000/?debug=1` on the phone, on the same Wi-Fi. (a) Scroll the whole journey and tell me how it looks and feels. (b) If you can connect it to Chrome's remote DevTools (Android) or Safari's Web Inspector (iPhone), read the `[engine] … fps drawn` line while scrolling: it should hold ≥ 30. (c) Leave it scrolling slowly for about 10 minutes and tell me if it gets hot or stutters (the thermal run). (d) Rotate it once mid-page.
2. A tablet, if you have one: the same, in both orientations.
3. Still open from earlier phases: the Phase 4 visual review (now also on a phone), the NVDA pass, the `/quick` budget decision, the featured repos, and the domain.

### Notes

- A ResizeObserver reports once when it starts. The first version refreshed ScrollTrigger on that report, which reset the scroll position and cut short smooth jumps (two navigation e2e tests caught it). It now refreshes only on a real change of height.
- `next start` launched through `npx` outlived its background task on Windows and kept serving a stale build on port 3220; it was stopped by process id. Starting `node node_modules/next/dist/bin/next start` directly avoids this.

---

## Phase 7: Stretch scenes (done 2026-12-10)

All nine scenes are now in the journey: Arrival, About (Origin), Education, Experience, Projects, Skills, Achievements, Beyond technology, Contact. Your two decisions at the start of the phase: leadership stays in the Experience panel, and the bio stays on Arrival.

### What exists now

| Area | Files |
|---|---|
| World layout | `config/world.ts`: anchors for Origin (between Arrival and Education), Achievements and Beyond (between Skills and Contact). Contact moved 810 units further along the path, by (810, 0, −880), to make room; its keyframes moved with it. A fourth near star shell covers the new stretch. Key lights for the three new regions |
| Beyond technology (Scene 8) | `components/canvas/regions/BeyondRegion.tsx`, `shaders/instruments.ts`, `lib/procedural/instruments.ts`. Four strings tuned G, D, A, E (196, 293.66, 440, 659.25 Hz; drawn 60 times slower), each a bright core and a soft halo, displaced as standing waves in the vertex shader. Behind them, an arc of 88 piano keys (52 white, 36 black, one instanced draw call) and a warm nebula that swells slowly, like a bow. Hovering a string with a mouse, clicking or tapping it, or pressing its button in the panel ("Pluck a string": G, D, A, E) plucks it; keyboard focus on a button lights its string. Camera: the strings side on, with the keys behind them; then closer and centred |
| Achievements (Scene 7) | `components/canvas/regions/AchievementsRegion.tsx`, `shaders/observatory.ts`, `lib/procedural/observatory.ts`. An observatory ring with survey plates. Each plate's glyph shows its group: rings for academic results, rising bars for competitive programming, a cross for service. A raised inner arc holds the four leadership plates, facing in (chevrons). The ring sways slowly. Hovering or focusing a block in the panel lights its plates and turns them towards the camera, and the reverse works too. Plates come from data (`surveyPlates()` in `lib/world/layout.ts`); GitHub beacons appear on the ring once you choose featured repos |
| About (Scene 2) | `components/canvas/regions/OriginRegion.tsx`. A small home planet with four markers in slow orbit: NIT Trichy, IIT Madras, leadership, violin (`originMarkers` in `data/profile.ts`, validated). The panel shows current focus, location and the four highlights as links to their scenes. Hovering or focusing a link brightens its marker, and clicking a marker flies to its scene |
| Panels | `components/sections/scenes.tsx`: `OriginSection`, `AchievementsSection` (service; LeetCode; pointers to Education for NPTEL and CGPA and to Experience for leadership), `BeyondSection` |
| Markers, DOM ↔ 3D | `components/canvas/objects/markers.ts`: `data-marker` on DOM elements matches an object in the scene. Hover or focus on either highlights both. The listeners load with the region chunks, so the route ships no new JavaScript. `MarkerProxy` in `PickProxy.tsx` is the 3D side. Controls that act only on the 3D view carry `data-needs-3d` and are hidden unless `html[data-engine="ready"]` |
| Tests | Unit: 161 (adds `stretch.test.ts`: string tuning and layout, the key arc, ring slots, survey plates and their order, marker ids, region spacing, the contact move, star coverage, and every anchor in view from its keyframe in landscape and portrait; origin-marker validation). E2E: `stretch.spec.ts` (About's links name and reach their scenes; the Achievements pointers; string buttons hidden without 3D; with 3D they show, light their string on focus and pluck). The budget test now walks all nine regions. Full run: 75 passed, 11 skipped |

### Exit criteria (§Q Phase 7)

| Criterion | Result |
|---|---|
| Same budgets | ✔ e2e on every region at its keyframe. In the GPU screenshots (Medium tier, 1440 × 900): About 17 draw calls, Achievements 13, Beyond 17 (16 at its second stop); Low tier (phone) 12 to 14. Triangles ≤ 20 000, points ≤ 33 000 |
| Reduced-motion still | ✔ Checked by eye. The ring stops swaying, the markers stop orbiting, the strings hold still and a pluck becomes a flash of light without movement; the camera cuts to each keyframe as elsewhere |
| Portrait keyframe | ✔ Each scene has its own portrait framing, with the object above the sheet line. Checked at 390 × 844 and 820 × 1180; the stretch unit test checks every anchor is in view at aspect 0.46 and 1.6 |
| Description text | ✔ "Describe this scene" for all three, in `data/scenes.ts` |
| Bundle sizes (gzip level 9) | ✔ `/` 183.9 KB (≤ 185), `/quick` 173.7 KB (unchanged); region chunks: About 4.1 KB, Achievements 5.9 KB, Beyond 5.5 KB (≤ 40). The About markers live in `data/origin.ts`, not `profile.ts`, which a client island imports |

### Differences from the blueprint

- **Leadership stays in Experience** (your decision). Achievements shows the four roles as a second arc of plates in 3D, and its panel points to Experience instead of repeating them. Likewise NPTEL results and CGPA: they are plates on the ring, and the panel points to Education, where they're listed.
- **No bio paragraph on About** (your decision: the bio stays on Arrival). About shows current focus, location and the four highlights.
- **About's markers link straight to their scenes** instead of opening a one-line fact first: each link's text already is the fact. The panel list is the same on every width, so there are no horizontal chips on phones.
- **The ring sways** back and forth (about ±20°) instead of turning all the way round, so the plates you can read stay on the side facing you. Phones get the same ring, not a vertical stack of plates: the plates are readable above the sheet line, and the panel lists everything.
- **Strings are thin tubes**, not flat ribbons, so they read from any angle. A mouse hover plucks a string, as the blueprint says; touch needs a tap.
- **Beyond's camera** starts wide with the strings side on, then moves closer, instead of a glide along the strings followed by a pull-back. With the panel on the left, a glide along the strings put them behind the text.
- **Scene-to-scene transitions are the ordinary camera flight.** Not built: Origin's rise above the orbital plane, the ring's light warming towards Beyond, and the strings fading into a thread towards Contact.
- **No sound yet.** Plucks are visual; tones and your violin phrase come with Phase 8 (audio).

### Still needed from you

1. **A look at the three new scenes**, as part of the Phase 4 visual review: About, Achievements and Beyond technology, on a laptop and on your phone. Try plucking the strings, and hover the Achievements blocks.
2. **Your violin recording** for Scene 8 (optional, Phase 8, §I.6).
3. Still open from earlier phases: real-device frame rates and the thermal run, the NVDA pass, the `/quick` budget decision, the featured repos (they would also add beacons on the Achievements ring), and the domain.

### Notes

- R3F copies `uniforms` passed as a prop, so the new materials pass them through `args`, like the existing ones.
- React Compiler's lint (`react-hooks/immutability`) refuses mutating a memoised value after it's been passed to a hook. Per-frame state lives in refs or inside an effect's closure instead.
- Region chunks load lazily, so focus can already sit on a marker before its listeners exist; `markers.ts` picks it up when it installs (an e2e test caught this).

---

## Phase 8: Audio (done 2026-12-10)

Sound is off by default. The "Sound" toggle in the HUD turns it on, and nothing is created or downloaded until then. Everything you hear is synthesised in the browser, so the site ships no audio files (0 KB of the 1.1 MB budget) and nothing needs a licence or a credit.

Also in this phase, at your request: **the typeface is now Hanken Grotesk** instead of Geologica.

### What exists now

| Area | Files |
|---|---|
| Typeface | `app/layout.tsx`: Hanken Grotesk (SIL OFL 1.1, designer Alfredo Marco Pradil and Hanken Design Co., per google/fonts `METADATA.pb`; variable weight 100 to 900) via `next/font`. Credit updated in `data/site.ts`. Its digits are tabular by default, so dates stay aligned. The Arrival name now breaks one word per line at every width (`w-min`), as it did with Geologica |
| Toggle | `components/ui/SoundToggle.tsx`, loaded after hydration by `SoundIsland.tsx`, so it adds nothing to the route's initial JS. A `<button aria-pressed>` named "Sound" beside Settings, with four small bars (level when on, flat when off). Hidden where the browser has no Web Audio. Not on `/quick` |
| Opt-in and return visits | `lib/audio/runtime.ts`: the page's one `AudioContext`, created inside the click that turns sound on (plus one silent sample, which older iOS needs). If sound was left on last time, the toggle shows "on" with the hint "Sound resumes on your next click" (also its accessible description), and the context starts on the first click, tap or key press anywhere |
| Engine | `lib/audio/engine.ts`, a 4.2 KB chunk loaded only after opt-in. Master gain, limiter and a shared synthetic reverb; ambience, UI and scene buses (§I.2). Every level change is a ramp. Turning sound off fades out over 0.3 s and suspends the context. A hidden tab does the same and resumes when it returns |
| Sounds | `config/audio.ts` (all levels and timings), `lib/audio/synth.ts` (pure generators), `lib/audio/events.ts` (cue rules). **Ambience:** four slowly breathing voices on the violin's open strings an octave down, over a band of drifting noise; it fades in over 2 s. In Beyond it glides over 3 s to a warmer, fuller G major bed and back when you leave. **Focus:** a soft tone, pitched by scene (rising through the journey on a G major pentatonic); releasing focus plays it a fourth lower and quieter. **Scene 8 strings:** every pluck (mouse, tap or button) plays that string, synthesised by Karplus–Strong and tuned within 3 cents. **Contact:** a rising "transmit" glide on any contact link or Copy email. **Arriving at a scene:** a very low swell, at most once every 2.5 s |
| Reduced motion | No arrival swell, and the transmit glide becomes a plain tone (§I.1). Ambience, focus tones and plucks stay |
| Settings | "Sound volume" slider (0 to 100 %, default 80 %), saved with your other settings. Output gain is volume squared, which tracks loudness more closely |
| Tests | Unit: 172 (adds `audio.test.ts`: string tuning at 44.1 and 48 kHz, decay and silent ends, the reverb tail, the seamless noise loop, a tone per scene, the fourth on release, the reduced-motion rules, the warm bed only in Beyond, off by default). E2E: `audio.spec.ts` in Chromium (desktop and mobile) and **Firefox**: no `AudioContext` before a gesture (every context the page creates is counted), on/off/persist, the return-visit hint and first-click start, a hidden tab suspending and resuming, transmit with and without reduced motion, no toggle and no context on `/quick`, no toggle without Web Audio, volume persisting, and (desktop Chromium with 3D) focus tones, plucks and the warm bed |

### Exit criteria (§Q Phase 8)

| Criterion | Result |
|---|---|
| No audio before a gesture in any browser | ✔ Chromium and Firefox (e2e counts contexts). **Safari not tested:** Playwright's Windows WebKit has no Web Audio at all, so it can't stand in. Needs a Mac or iPhone (below) |
| Total audio ≤ 1.1 MB | ✔ 0 KB of audio files. JavaScript: engine chunk 4.2 KB and toggle chunk 1.2 KB, both after first load |
| Tab hide/show, persistence, reduced-motion rules | ✔ e2e (hiding is simulated by overriding `visibilityState`) |
| Levels | ✔ Rendered offline in Chromium at the default volume: the bed sits around −26 dB RMS, cues 2 to 4 dB above it, highest peak −7.6 dBFS, no clipping |
| Bundle sizes (gzip level 9) | ✔ `/` 184.1 KB (≤ 185; +0.2 KB for the volume slider and the island stub), `/quick` 173.7 KB (unchanged) |

### Differences from the blueprint

- **No ambient recording.** §I.3 planned a 60 to 75 s ambient file. The bed is synthesised live instead: no download, no licence, no loop seam, and it can glide between the cold and warm moods instead of crossfading two files.
- **The violin phrase (§I.6) is not built yet.** It needs your recording. The Scene 8 strings already sound when plucked. When the recording exists, the plan stands: it plays once after 2 s in Beyond, with a "Play the phrase" button, and its analyser drives the strings.
- **Hint wording** says "click", but a tap or key press works too.
- **Typeface:** Hanken Grotesk replaces Geologica (§K.3, your request). It was the cleanest of the six candidates compared, and the only one with a true light weight for the name in capitals (Schibsted Grotesk, the blueprint's alternative, starts at 400).

### Still needed from you

1. **Listen.** Turn on Sound, scroll through, focus a project, pluck the strings in Beyond, and press Copy email in Contact. Tell me if anything is too loud, too quiet or grating; every level is one number in `config/audio.ts`.
2. **Safari:** one check on a Mac or iPhone. Turn sound on, reload (the hint should appear and sound should start on your first tap), and switch tabs and back. On iPhone, Web Audio follows the silent switch.
3. **The font:** check that Hanken Grotesk fixes what bothered you. Switching to another face is a one-line change in `app/layout.tsx`.
4. **Your violin recording** for Scene 8 (optional, §I.6): a 30 to 45 s solo phrase.
5. Still open from earlier phases: real-device frame rates and the thermal run, the NVDA pass, the `/quick` budget decision, the featured repos and the domain.

### Update after Phase 8 (2026-12-10, your follow-up): sound on by default

- `audio.defaultEnabled` and the settings store now default to **on**. Browsers still forbid audio before a gesture, so sound starts on the visitor's first click, tap or key press (scrolling does not count), and until then the toggle carries the hint "Sound starts on your first click" (also its accessible description). The hint no longer catches clicks.
- Pressing Sound before anything has played turns it off without creating an `AudioContext`, and that choice is remembered.
- Settings saved under the old default (version 1) are moved to on, because a saved "off" there was almost always just the default. A choice saved from now on (version 2) is kept.
- Tests: unit (default on in data and store, the v1 → v2 move), e2e in Chromium and Firefox (nothing before a gesture even when on, first click starts it, off-first never creates a context, v1/v2 saves).
- **Accessibility note:** with sound on by default, a screen-reader user's first key press starts the ambience under their reader (WCAG 1.4.2 asks for a way to stop it, which the toggle is: it sits right after Quick view and the skip link in the header). Worth listening for in the NVDA pass.

### Notes

- Importing one constant from `config/audio.ts` into the settings store put the whole file into the route's initial JS (Turbopack didn't drop the unused exports). The volume default now lives in `stores/settings.ts`.
- **Flaky 3D e2e tests under load.** With software GL and several workers, three 3D tests failed once each in full runs: the GPU budget walk (a sample counted about twice the points), a route-map jump, and the mobile focus walk. Each passes repeatedly on its own (`--workers=1`). None touch sound. A full run with `--workers=2` had one such failure. Worth making these wait for a settled frame in Phase 10.
- `npx playwright install firefox` is needed once on a new machine (or in CI) for the Firefox project.

---

## Phase 9: Polish (done 2026-12-10, pending your visual review)

### What exists now

| Area | Files |
|---|---|
| Bloom + Vignette (High only, T-09) | `components/canvas/engine/PostEffects.tsx`, settings in `config/world.ts` `POST_EFFECTS`. One new dependency, **`postprocessing` ~6.39.6** (its peer range caps three `<0.188`, which matches our pin). Loaded as its own chunk only when the tier is High, so Medium, Low and phones never download it. Scene → half-float, 4× multisampled buffer → one effect pass (Bloom with mipmap blur, high threshold, + Vignette) → screen. The canvas itself drops antialiasing on High, since the composer multisamples |
| Same look, plus glow | Inside a normal render target three tone-maps nothing and blends additive points in linear light, so a standard composer made the galaxy and nebula dimmer and greyer. `renderLikeScreen` makes three render into the buffer exactly as it renders to the screen (per-material ACES, sRGB-encoded before blending), so High matches the other tiers and only adds glow. Compared frame by frame with `?debug=1&post=0`, a debug-only switch you can use too. It relies on how three 0.187 picks output settings; the comment says what to re-check on a three upgrade |
| NaN fix (all tiers) | With bloom on, Experience, Projects and Beyond went fully black. Some shaders took `pow()` of a value that can dip just below zero (MSAA samples outside a triangle, or `1 - abs(dot)` rounding), which gives NaN; on screen a NaN pixel is just black, but bloom's blur spreads it over the frame. Every `pow` base is now guarded (`shaders/bodies.ts`, `instruments.ts`, `planet.ts`), and `tests/unit/shaders.test.ts` fails on an unguarded one |
| Route-reveal ending (§A, §F.2) | `components/canvas/environment/JourneyRoute.tsx`, `lib/procedural/route.ts` (pure, tested), `shaders/route.ts`, the Contact scene's `camera.outro` in `data/scenes.ts`, `ENDING` in `config/world.ts`. Contact is one viewport longer (`scrollLength` 2.2). Over that last stretch the scroll pulls the camera back to an overview and a faint `blue-giant` line through every scene lights from Arrival to Contact, a node at each scene and a `corona` head, the 3D twin of the route map. Landscape: a side view, the route left to right like a timeline, clear of the route map. Portrait: looking back from above Contact, the route running up the screen. Hidden during the journey, so no earlier composition changes. Two draw calls. Reduced motion: the camera cuts to the overview past the middle of that stretch |
| Intro | `components/canvas/camera/IntroController.tsx`: the camera holds the opening pose from mount and the 6 s push-in starts on the first drawn frame, as the canvas fades in. Before, it started at mount, so shader compiles and the invisible canvas ate its first second. Any scroll, key or press before or during it still ends it |
| Tests | Unit 193 (adds `ending.test.ts`: the ending range and easing, the route generator, the overview keeps every scene in front of the camera and inside the far plane and, in landscape, inside the frame; `shaders.test.ts`). E2E adds: the ending pulls the camera to the overview at the bottom and gives it back on scrolling up; under reduced motion it cuts there |

### Exit criteria (§Q Phase 9)

| Criterion | Result |
|---|---|
| High-tier visuals approved by you | **Waiting for you** (below) |
| Budgets still met | ✔ **GPU, High with effects** (this laptop's GPU, 1440 × 900, every scene and the ending): at most 54 draw calls (budget 100, Experience), 250 663 points (260 000), 136 465 triangles (500 000). The bloom passes are counted: `renderer.info` now covers the whole frame. **Bundles (gzip 9):** `/` 184.3 KB (≤ 185; +0.2 KB, the ending and the intro change), `/quick` 173.7 KB (unchanged); `postprocessing` is a separate chunk fetched only on High |
| Tests | ✔ Unit 193. E2E 113 passed in a full run (13 skipped by design); the one failure was my new ending test comparing a phone against the landscape pose, fixed and rerun (canvas spec 18/18) |

### Differences from the blueprint

- **`postprocessing` directly, not `@react-three/postprocessing`.** The wrapper also pulls in `n8ao` and `maath` for effects we don't use, and a 60-line composer fits our GSAP-driven render loop (`frameloop="never"`) more simply. One dependency instead of three.
- **No ToneMapping effect.** §F.6 implied the composer would tone-map at the end; that changed the look (see "Same look, plus glow").
- **The route line runs through the scenes, not along the camera path** (§F.2 said "a line along the camera path curve"). The camera path weaves above and beside each scene; a line through the scenes themselves reads as the route you travelled and matches the route map. It reveals with the ending's scroll, not as you travel, so earlier scenes are untouched.
- **The camera's far plane is 7000** (was 3000) so the overview reaches Arrival. Nothing else is far enough away to notice.
- **Not done: an Arrival poster image** (§J.2 stage 0). The poster is still the plain void colour the canvas fades in over. A real still would need a rendered capture of the scene, which belongs with your visual sign-off.

### Still needed from you

1. **Look at High.** Settings → Quality → High (or a desktop that picks it). Compare with `?debug=1&post=0` if you like. Every bloom and vignette value is one number in `config/world.ts` `POST_EFFECTS`.
2. **Scroll to the very bottom** on a laptop and a phone: the pull-back and the lit route. The framing is in `data/scenes.ts` (Contact `outro`), the timing in `ENDING`.
3. Still open from earlier phases: listen to the sound, Safari on a Mac or iPhone, real-device frame rates and the thermal run, the NVDA pass, the `/quick` budget decision, featured repos, the domain, the violin recording.

### Notes

- Pre-existing, seen in Chromium's console on every tier: `GL_INVALID_VALUE: glGetProgramiv: Program object expected` a few times while scrolling fast. It looks like a region unmounting while its `compileAsync` is still running. Harmless so far; worth a look in Phase 10.
- The Vitest "reading 'config'" startup failure came several times in a row this phase. Clearing `node_modules/.vitest-cache` did not help; rerunning or `--maxWorkers=4` did.

---

## Phase 10: Production hardening (done 2026-12-10, not deployed)

Phase 10 is the last planned phase. It makes the site safe and measurable to ship; it cannot finish the items only you can do (the list at the end). Nothing has been pushed to GitHub or deployed: both need your explicit yes.

### What exists now

| Area | Files |
|---|---|
| Security headers (§N.4) | `config/security.ts`, served by `next.config.ts` `headers()` on every path, 404s included: a Content Security Policy, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, a `Permissions-Policy` that turns off camera, microphone, geolocation, payment and USB, `X-Frame-Options: DENY`, `Cross-Origin-Opener-Policy: same-origin` and HSTS (2 years). Everything loads from our own origin: fonts are self-hosted by `next/font`, GitHub details are read at build time, and there are no third-party scripts |
| CSP decision | `script-src 'self' 'unsafe-inline'`. Next streams its page data as inline scripts, and pages are static with a daily revalidate, so a per-request nonce would make every page dynamic and hashes change with every build. Everything else is strict (`default-src 'self'`, `object-src 'none'`, `frame-ancestors 'none'`, `base-uri` and `form-action 'self'`, `upgrade-insecure-requests`). Dev adds only what the dev server needs (`'unsafe-eval'`, `ws:`) |
| Caching | `/resume/*` and `/stills/*` revalidate on every visit (`max-age=0, must-revalidate`), so a replaced resume PDF is never served stale. Hashed `/_next/static` files keep Next's one-year immutable cache |
| Poster stills (§J.2 stage 0) | `npm run stills` (`scripts/capture-stills.ts`) renders the real Arrival scene in headless Chromium on the GPU, with all DOM hidden, and writes `public/stills/arrival-landscape.avif` (1600 × 1000, 26 KB) and `arrival-portrait.avif` (800 × 1600, 26 KB), budget 60 KB each. `CanvasHost.tsx` shows the still (a `<picture>`, portrait on `SHEET`) until the canvas fades in, and it fades away past Arrival. Rerun after changing how Arrival looks |
| Open Graph image | The same script writes `app/opengraph-image.jpg` (1200 × 630, 71 KB, mozjpeg; the old PNG is gone) with its alt text in `opengraph-image.alt.txt` |
| Bundle budgets | `npm run budgets` (`scripts/check-budgets.ts`), gzip 9 on the production build: initial JS of `/` and `/quick` (≤ 185 KB), the post-processing chunk (≤ 60 KB), the largest chunk (≤ 300 KB). Fails the run on any overrun |
| Lighthouse CI | `npm run lhci` with `lighthouserc.json`: `/` and `/quick`, 3 runs each, Lighthouse's mobile profile (slow 4G, 4× CPU slowdown). Accessibility and best practices ≥ 0.95, LCP ≤ 2.5 s and CLS ≤ 0.05 fail the run; performance and total blocking time warn. Reports go to `.lighthouseci/` (git-ignored). **New dev dependency: `@lhci/cli` ~0.17.0**, the standard Lighthouse runner for CI (§N.1 named it); nothing in the site uses it. It wants Node ≥ 22.19; it ran fine on this machine's 22.15 |
| CI | `.github/workflows/ci.yml` on every push to `main` and every pull request: `npm ci`, typecheck, lint, unit tests, build (snapshot only, `GITHUB_FETCH=off`), budgets, Playwright (desktop and mobile Chromium, Firefox for sound), Lighthouse CI; reports uploaded as an artifact. `playwright.config.ts` skips its own build when `E2E_SKIP_BUILD` is set, so CI builds once. It has never run: there is no GitHub repository yet |
| Launch check | `npm run launch:check` (`tests/launch/`, a separate Vitest project, not part of `npm test`): fails while anything you must supply is missing. Today it fails on 4 checks, as expected: the domain TBD, the site address, featured repos, and a GitHub snapshot covering them; it passes the resume PDF and the stills |
| Feature flags | `config/features.ts`: `postProcessing` is now a real site-wide off switch read by `Experience.tsx` (it was a stale `false` nobody read); the unused `githubFetch` flag is gone (`GITHUB_FETCH=off` is the switch) |
| Error pages | Reviewed `app/error.tsx`, `global-error.tsx`, `not-found.tsx`: each offers Quick View as the way out, and the global one carries inline styles that the CSP allows. No change needed |
| Tests | Unit 196 (adds `security.test.ts`). E2E adds `security.spec.ts`: headers on `/`, `/quick`, the resume and a 404; the resume's cache header; no CSP violation while the 3D view, sound and the ending run, nor on Quick View |

### Exit criteria (§Q Phase 10)

| Criterion | Result |
|---|---|
| Security headers on every response, no CSP violations | ✔ E2E, desktop and mobile Chromium |
| Budgets enforced | ✔ `/` 184.5 KB (≤ 185, 0.5 KB to spare), `/quick` 173.7 KB, post-processing chunk 14.0 KB, largest chunk 232.4 KB (three.js) |
| Lighthouse (mobile profile, median of 3) | `/`: accessibility 100, best practices 100, SEO 100, performance 77, LCP 0.93 s, CLS 0, total blocking time 1.1 s (warns). `/quick`: 100 / 100 / 100, performance 97, LCP 0.77 s, CLS 0, TBT 0.18 s |
| Full test run | ✔ `npm run check` (typecheck, lint, unit 196). E2E **126 passed, 0 failed, 0 retried** (14 skipped by design: tests tied to one device project or to a real GPU) |
| CI | Written, not yet run (needs a GitHub repository) |
| Deployed on Vercel with the domain | **Waiting for you** (domain, and your yes) |

### Differences from the blueprint

- **Total blocking time on `/` is over the 300 ms target** under Lighthouse's 4× slower CPU. It comes from building the 3D scene (the three.js chunk and React mounting it) about 5 s after load, once the page is painted and readable; the text, links and Quick View are interactive server HTML. Shrinking it means mounting the scene over several frames, a structural change I left out of this phase. Real phones get the Low or Medium tier, which builds less. Kept as a warning, not an error.
- **No nonce-based CSP** (see CSP decision).
- **Lighthouse runs on the production build locally and in CI, not against Vercel previews.** Without a repository there are no previews yet; pointing `lighthouserc.json` at a preview URL is a one-line change later.

### Still needed from you (launch)

1. **Say yes to a GitHub repository and a Vercel deploy.** I will not push or deploy without it. Tell me if the repository should be public or private.
2. **The domain** (`data/site.ts` `seo.siteUrl`). Until then there are no canonical links, sitemap entries or absolute Open Graph URLs.
3. **Featured repositories** (Phase 5), then `npm run snapshot:github` and commit.
4. **Visual reviews:** Phases 4, 7 and 9 (High, the ending) and the new Arrival poster still.
5. **Real devices:** Safari on a Mac or iPhone, an Android phone, frame rates, the 10-minute thermal run.
6. **NVDA pass**, the **`/quick` budget decision** (50 KB target vs 173.7 KB today), the **LeetCode count** on launch day, and the **violin recording** for Scene 8.
7. Then `npm run launch:check` passes, and launch is your call.

### Notes

- Carried over: Chromium's console still shows `GL_INVALID_VALUE: glGetProgramiv` a few times while scrolling fast (a region unmounting during `compileAsync`). Harmless in every test so far; not fixed.
- New commands: `npm run stills`, `npm run budgets`, `npm run lhci`, `npm run launch:check`. `npm test` now runs only the `unit` Vitest project.
- `AGENTS.md` is generated by `next dev` (Next's agent guidance) and is committed so the tree stays clean.

### Update after Phase 10 (2026-12-10): public repository and first deploy

- On your go-ahead: public repository https://github.com/abhioppppp/3dportfolio, and a Vercel deploy (free Hobby plan) at https://3dportfolio-three-beta.vercel.app. Before the first push, your roll number was removed from every commit (it was in the TnP resume's file name in `docs/BLUEPRINT.md`); the old history is only in the local branch `backup/pre-public-scrub`.
- Vercel is not connected to GitHub yet ("Login Connection" missing), so pushes do not deploy by themselves: connect GitHub in Vercel's account settings, or deploy with `vercel deploy --prod`.
- CI's first runs found two things: Firefox needs a sound device on Linux (a silent PulseAudio sink now), and **a real bug**: a scene jump clicked before Lenis loaded, on a slow device, stopped halfway, because ScrollTrigger's refresh scrolls to the top and back and that cancels a native smooth scroll. `lib/animation/scroll.ts` now resumes a jump in flight after every refresh (and when Lenis starts) unless the visitor scrolls themselves.

