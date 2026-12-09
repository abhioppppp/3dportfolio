# Progress

Phase plan: `docs/BLUEPRINT.md` §Q. Approved decisions: `CLAUDE.md`.

| Phase | Status |
|---|---|
| 0. Decisions and content | Done 2026-12-09 (blueprint approved with changes) |
| 1. Scaffold and data layer | **Done 2026-12-09** |
| 2. 3D foundation spike | **Done in the lab 2026-12-09.** Real-device frame rates still to measure (your phone and laptop) |
| 3. Quick View, semantic DOM, a11y, SEO | Not started (can run alongside Phase 2) |
| 4 to 10 | Not started |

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

Needed later, not blocking: featured GitHub repos (Phase 5), the current LeetCode count and date before launch, an optional change of the auto-generated LeetCode username, and a violin recording for Scene 8 (Phase 8).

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

### Known issue: intermittent unit-test failure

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

**Decision needed (budget):** the Next 16.5 + React 19.3 framework chunks alone come to about 172 KB, before any of our code, so the 170 KB budget cannot be met as written. GSAP, ScrollTrigger and Lenis now load after hydration, which took the initial JS from 229 KB to 177 KB. I recommend **raising `JS_BUDGETS_KB.routeInitial` to 185 KB**, measured as "framework + 15 KB of islands". It is unchanged until you agree.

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
2. **The route JS budget** decision above.

### Known issue (again)

The Vitest "reading 'config'" failure hit twice in a row after this phase's file changes; deleting `node_modules/.vitest-cache` fixed it at once.
