# Progress

Phase plan: `docs/BLUEPRINT.md` §Q. Approved decisions: `CLAUDE.md`.

| Phase | Status |
|---|---|
| 0. Decisions and content | Done 2026-12-09 (blueprint approved with changes) |
| 1. Scaffold and data layer | **Done 2026-12-09** |
| 2. 3D foundation spike | Next. Waiting for your go-ahead |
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

| Item | Where |
|---|---|
| Availability line (for example "Open to internships from May 2027") | `data/profile.ts` |
| Domain | `data/site.ts` `seo.siteUrl` |
| Approve or rewrite the draft bio | `data/profile.ts` (`bioApproved: false`) |
| Qualcomm internship start and end months (needed before 1 January 2027, when a year-only start stops counting as "upcoming") | `data/experience.ts` |

Needed later, not blocking: featured GitHub repos (Phase 5), the current LeetCode count and date before launch, an optional change of the auto-generated LeetCode username, and a violin recording for Scene 8 (Phase 8).

### Notes

- `resumes/` is git-ignored because the files hold your phone number, and the TnP one your date of birth and photo.
- `.github/modernize/` appeared during this session. An editor extension (GitHub Copilot "modernize" agent hooks) created it. It has its own `.gitignore` and is excluded from lint. It was left untouched.
- Playwright's Chromium is installed in the local user profile. CI will need `npx playwright install chromium`.

### Updates after Phase 1 (2026-12-09, your follow-up messages)

- **Projects you didn't build:** every mention is removed from the code, data, docs and git history. They never appeared in site content.
- **Qualcomm:** added as the newest experience entry: "Interim Engineering Intern", Summer 2027, status `upcoming` (a new status, derived from the start date). No bullets or tech until you share what the role involves. The Experience scene gets a signal beacon for it (Phase 4). The draft bio now mentions it.
- **IIT Madras BS:** 2024 – 2028 (expected).
- **Location:** "Chennai, India (studying in Tiruchirappalli)".
- **Resume download:** `public/resume/Abhinav-Anand-Resume.pdf` is your 1-page resume with only the phone number removed. The .docx was edited (one text run) and exported with Word. Checks: 1 page, 107 KB, extracted text has no 10-digit number, LinkedIn, GitHub and LeetCode links intact, layout unchanged. If you edit your resume, regenerate the PDF the same way.
- Tests: 28 / 28 pass, plus typecheck, lint and build.

### Known issue: intermittent unit-test failure

About 1 in 6 Vitest runs fails before any test runs: every file reports `TypeError: Cannot read properties of undefined (reading 'config')` at its first `describe`. It never produced a wrong result, and a plain rerun passes. It is not caused by the code: the committed Phase 1 state failed the same way. It seems to follow larger file changes or idle gaps, but I couldn't reproduce it on demand, and turning off Vitest 5's file module cache (`fsModuleCache`) did not prevent it. **Workaround:** rerun; if it keeps failing, delete `node_modules/.vitest-cache`. Revisit with a Vitest patch release, or move to Vitest 4, if it gets worse.

---

## Phase 2: 3D foundation spike (next)

Scope (blueprint §Q): `CanvasHost` (eligibility checks, poster, dynamic import), `Experience`, the single-loop bridge (GSAP ticker → Lenis → ScrollTrigger → R3F `advance`), render gate, `cameraRig` with 2 keyframes, starfield generator, tier detection skeleton, PerformanceMonitor, context-loss handling, `renderer.info` logging.
New dependencies to install then: three, @types/three, @react-three/fiber, @react-three/drei, gsap, @gsap/react, lenis, zustand (versions in CLAUDE.md).
Exit criteria: one rAF in the Performance panel; 60 fps on desktop and ≥ 30 fps on a mid-range phone with the starfield; the poster fallback works; the loop-ownership decision is confirmed, or switched to the fallback.
