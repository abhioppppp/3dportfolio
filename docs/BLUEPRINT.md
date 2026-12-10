# Immersive 3D Portfolio: Architecture Blueprint

**Owner:** Abhinav Anand
**Prepared:** 2026-12-09
**Status:** Approved 2026-12-09, with the changes recorded in `CLAUDE.md` (Content rules, Approved product decisions). Progress: `docs/PROGRESS.md`.

---

## How to read this document

**Labels**

| Label | Meaning |
|---|---|
| **[CONFIRMED]** | Verified from one of your resumes, the repository, the npm registry, or an official documentation page (cited). |
| **[ASSUMPTION]** | Everything else: recommendations, estimates, design proposals, and facts I could not verify. |
| **[UNVERIFIED]** | An item from your summary (prompt Section 1) that does not appear in any resume. It will not be used until you confirm it. |
| `TBD` | A value that is missing. It stays a placeholder in the data files until you supply it. |

Most of this document is a proposal, so most of it is [ASSUMPTION] by nature. To keep it readable, a section whose whole content is a proposal carries the label once on its heading ("Proposal, [ASSUMPTION]"). Facts inside such a section are still marked [CONFIRMED] inline.

**Deliverable map**

| Deliverable | Section |
|---|---|
| Repository inspection and sources checked | §0 |
| A. Creative direction and concept | §A |
| B. 9-scene storyboard with MVP vs stretch | §B |
| C. Content verification table | §C |
| D. Technical architecture and version compatibility matrix | §D |
| E. Technology and dependency recommendations | §E |
| F. Three.js / R3F engineering plan | §F |
| G. Camera and navigation architecture | §G |
| H. GitHub and LeetCode integration plan | §H |
| I. Sound design plan | §I |
| J. Loading experience design | §J |
| K. Visual design system | §K |
| L. Desktop, tablet and mobile strategy with quality tiers | §L |
| M. Production readiness | §M |
| N. Performance targets and test and monitoring plan | §N |
| O. Folder structure and data schema | §O |
| P. Asset strategy | §P |
| Q. Phased roadmap | §Q |
| R. Conflicts and resolutions | §R |
| S. Risk register | §S |
| T. Decisions requiring your approval | §T |

---

## 0. Repository inspection and sources checked

### 0.1 What exists in the repository today

| Path | Contents | Label |
|---|---|---|
| `CLAUDE.md` | Project instructions: stack (Next.js App Router, TypeScript strict, three.js, R3F, Drei, GSAP), architecture, animation rules, performance budgets, accessibility, design bar. States "no application code yet". | [CONFIRMED] |
| `.claude/skills/` | 23 project skills: 7 official GSAP skills, 13 `threejs-*` skills, `r3f-best-practices`, `particles-gpu`, `shader-noise`. | [CONFIRMED] |
| `.claude/SKILL_SOURCES.md` | Provenance and known-outdated patterns for those skills. `threejs-*` skills target three r186, R3F 9.8, React 19, drei 10.7. | [CONFIRMED] |
| `.dist/` | Empty folder. Purpose unknown. | [CONFIRMED] empty; purpose [ASSUMPTION] leftover |
| `resumes/offcampus/Abhinav Anand Resume 1 Page.pdf` and `.docx` | 1-page resume. | [CONFIRMED] |
| `resumes/offcampus/Abhinav Anand Resume 2 Page.pdf` and `.docx` | 2-page resume. | [CONFIRMED] |
| `resumes/oncampus/(TnP-format resume PDF)` | NIT Trichy Training and Placement format resume, 2 pages. Contains date of birth, gender, a photo, and the placement office's email and phone in place of yours. | [CONFIRMED] |
| `package.json`, `app/`, any source | None. Next.js is not scaffolded. Not a git repository. | [CONFIRMED] |

**Implication:** there are no installed versions to read yet, so the version choices in §D are recommendations from the npm registry, not from `package.json`. CLAUDE.md says to check installed versions before using any API. That check happens at scaffold time (Phase 1). [CONFIRMED]

**Privacy note on the TnP resume:** it holds your date of birth, gender and photo. None of these go into the portfolio, its data files, its metadata or its downloadable resume. [ASSUMPTION] recommended rule, listed in §T.

### 0.2 Profile links found in the resumes

The PDFs show "LinkedIn | GitHub | LeetCode" as link text only. I read the hyperlink targets from both `.docx` files (identical in both). [CONFIRMED]

| Profile | URL |
|---|---|
| GitHub | `https://github.com/abhioppppp` |
| LinkedIn | `https://www.linkedin.com/in/abhinav-anand-140328392` |
| LeetCode | `https://leetcode.com/u/QhXydeIoVQ/` |
| Email | `abhinavanand0409@gmail.com` (1-page and 2-page resume headers) |
| Phone | Present on the 1-page and 2-page resumes. Not reproduced here, and not published by default (see §T). |

The LeetCode handle `QhXydeIoVQ` looks auto-generated. If you plan to change it to a readable username, do it before launch, because the URL lives in one data file but will also be in search snippets and shared links. [ASSUMPTION]

### 0.3 Skills used for this blueprint

| Skill | Used for |
|---|---|
| `threejs-react-three-fiber` | Canvas props and defaults, `frameloop` modes, `advance`, `Html` portal caveat, PerformanceMonitor vs AdaptiveDpr behaviour, disposal rules, WebGPU caveats. |
| `threejs-performance` | Draw-call reduction (merge, instancing, BatchedMesh, LOD), fill rate and DPR, `renderer.info`, `compileAsync`, disposal, no per-frame allocation. |
| `gsap-scrolltrigger` | Scrub, labels, `refresh()` ordering, `refreshPriority`, `scrollerProxy`, cleanup in React. |
| `frontend-design` | Visual direction, type and palette discipline, the list of generic defaults to avoid. |
| CLAUDE.md skill precedence | Applied: package versions and official docs win; `threejs-*` authoritative for three/R3F; official `gsap-*` authoritative for GSAP. |

### 0.4 External sources checked (2026-12-09)

| Source | What it confirmed |
|---|---|
| npm registry (`npm view <pkg> version peerDependencies dist-tags`) | All versions and peer ranges in §D.6. |
| https://nextjs.org/docs/app/getting-started/installation | Node ≥ 20.9, TypeScript ≥ 5.1, Turbopack is the default bundler, create-next-app defaults include Tailwind and Cache Components. |
| https://nextjs.org/docs/app/guides/lazy-loading | "`ssr: false` is not allowed with `next/dynamic` in Server Components. Please move it into a Client Component." |
| https://nextjs.org/blog/next-16 | Turbopack default; caching opt-in via Cache Components / `"use cache"`; React Compiler stable but off by default; `middleware.ts` renamed `proxy.ts`; `next lint` removed; async `params`/`searchParams`. Next 16.2 to 16.5 posts exist and were **not** read; re-check at scaffold time. |
| https://gsap.com/pricing/ | "GSAP is now 100% free for all users, thanks to Webflow's support", plugins included. The separate Terms of Use page was not read. |
| https://github.com/darkroomengineering/lenis (+ `packages/react` README) | GSAP integration recipe (`lenis.on('scroll', ScrollTrigger.update)`, drive `lenis.raf` from `gsap.ticker`, `gsap.ticker.lagSmoothing(0)`, `autoRaf: false`); `syncTouch` default `false`; `respectReducedMotion` default `true`; React import `lenis/react`; CSS `lenis/dist/lenis.css`; no CSS scroll-snap support. |
| https://r3f.docs.pmnd.rs/api/canvas | Default `dpr` `[1, 2]`, default `frameloop` `always`, `eventSource` default is the canvas parent, `eventPrefix` default `offset`. |
| https://r3f.docs.pmnd.rs/advanced/scaling-performance | `frameloop="demand"` + `invalidate()`, PerformanceMonitor, `regress`, instancing guidance ("no more than 1000 [draw calls] as the very maximum, and optimally a few hundred or less"). |
| https://github.com/pmndrs/react-postprocessing | Built on `postprocessing`'s merged EffectPass; no deprecation notice. |
| https://docs.github.com/en/rest/using-the-rest-api/rate-limits-for-the-rest-api | 60 requests/hour unauthenticated (per IP), 5,000/hour authenticated. |
| https://docs.github.com/en/graphql/overview/rate-limits-and-query-limits-for-the-graphql-api | Points-based limits; lists only authenticated tiers. Whether GraphQL can be called without a token is not stated on that page. |
| https://leetcode.com/terms/ | No official public API mentioned. "crawling," "scraping," or "spidering" any part of the Service are "strictly forbidden". |

---

## A. Creative direction and concept (Proposal, [ASSUMPTION])

### A.1 The idea in one sentence

**A star survey of one person.** The visitor is an observer charting an uncharted region of space. Every celestial body is a real entry from your record, and its shape comes from that entry's facts, not from decoration.

### A.2 Why this concept and not "a pretty galaxy behind a CV"

- **Data shapes the bodies.** Annvaya's 19 user stories across 7 epics [CONFIRMED] become 19 satellites in 7 orbital bands. Sciera's 4 core modules inside a 100+ module codebase [CONFIRMED] become 4 lit modules in a lattice of 100+ dim ones. Megabot's 4 agents [CONFIRMED] become 4 moons. A visitor who reads the panel recognises the object. That is the difference between an experience and a background.
- **The opening line becomes the first object.** Your subtitle is "Building at the intersection of Software Engineering and Artificial Intelligence" (user-provided copy). Scene 1's central structure is two interlocking orbital rings, one for software engineering and one for AI. "Enter the universe" flies the camera through the point where they cross.
- **The journey is the timeline.** Experience stations sit in chronological order along the flight path (Assure, May 2025 → Sciera, Dec 2025 → Genworx, Dec 2026 [CONFIRMED]). Scrolling forward literally moves forward in time.
- **The ending pays off the journey.** At Contact the camera pulls back and the route you travelled stays faintly lit across the whole universe.

### A.3 Tone

Cinematic, quiet and exact. Long eased camera moves, a dark field with few bright things, and generous negative space. Each scene has one hero object. Everything else is context at low contrast.

### A.4 What this deliberately avoids

| Avoid | Instead |
|---|---|
| Generic purple-to-cyan gradients | A palette taken from real stellar colour temperatures (§K). |
| Glassmorphism cards | Annotation plates tied to their object by a leader line, like a labelled star chart (§K.6). |
| A 3D hero followed by a normal scrolling CV | The camera travels through all nine scenes. DOM panels are annotations of what is on screen. |
| Every effect as a custom shader | One parameterised planet shader, plus Drei and built-in materials wherever they suffice (§F). |
| Progress bars and skill percentages | A skill constellation whose links are the projects where skills were used together (§B, Scene 6). |
| Visual noise | One hero per scene. Particle density is capped by tier and kept lower than "maximum impressive". |

### A.5 The recruiter path is part of the concept

The first focusable element on every page is **"Quick view"**. It opens a plain, fast HTML document with all the content and a resume download (§M.1). In the survey metaphor it is "the catalogue": the same data in tabular form. It is not a fallback page bolted on at the end. It is built in Phase 3, before most scenes (§Q).

---

## B. Storyboard: nine scenes (Proposal, [ASSUMPTION] unless marked)

### B.0 World layout and shared rules

- **One continuous universe.** The nine scenes are regions along one gently curving flight path, not separate pages. Region spacing is large enough that only the current and next regions are inside the camera's far plane, so the renderer culls the rest for free.
- **The DOM drives the story.** Each scene has a matching semantic `<section>` in the document (heading, text, links). Scroll position through those sections drives the camera (§G). The 3D scene illustrates; the DOM carries the meaning.
- **Data, not hard-coding.** Each scene reads typed data files (§O.3). Field names below refer to that schema.
- **Each scene defines:** a desktop camera keyframe, a portrait keyframe (§L.4), a reduced-motion still composition (§M.5), a tier budget (§L.2) and optional audio cues (§I).

```
 Flight path (top-down sketch, not to scale)

  [1 Arrival]──►[2 Origin]──►[3 Education]──►[4 Experience: Assure → Sciera → Genworx]
                                                                    │
  [9 Contact]◄──[8 Beyond]◄──[7 Achievements]◄──[6 Skills]◄──[5 Project Galaxy]
```

### Scene 1: The Arrival

| Aspect | Plan |
|---|---|
| Purpose | First impression and orientation. Within about 3 seconds the visitor knows whose site it is, what you do, and that it can be explored or skipped. |
| Visual concept | Deep field: layered starfield, two faint distant galaxies, one restrained nebula wash. Centre: **the Core**, two thin interlocking orbital rings (Software Engineering, AI) slowly precessing. Their two crossing points glow softly. |
| Camera | Starts far out with a slow push-in (about 6 s, eased, interruptible). Comes to rest framing the Core with the title. On "Enter" or first scroll, the camera flies through a crossing point of the rings toward Scene 2. |
| Interactions | Pointer parallax (bounded). "Enter the universe" button. "Quick view" link. Sound toggle (on by default since 2026-12-10, see T-17). Scroll also starts the journey, so the button is never a gate. |
| Information shown | Name "ABHINAV ANAND" [CONFIRMED name]. Subtitle "Building at the intersection of Software Engineering and Artificial Intelligence" (your copy). Enter button. Quick view link. |
| Data fields read | `profile.name`, `profile.tagline`, `scenes.arrival.copy.enterLabel`, `links.quickView`, `audio.defaultEnabled` |
| Transition in / out | In: loader dissolves into the starfield, no hard cut (§J). Out: camera passes through the ring crossing; the rings pass the camera and the Origin planet resolves ahead. |
| Desktop vs mobile | Desktop: rings in 3/4 view, title left-aligned beside them. Portrait: rings seen more face-on, title below the Core, camera pulled back and FOV wider. Fewer stars and galaxies drawn as one billboard. |
| Audio cues | None until audio is enabled. Then a low ambient bed fades in over 2 s. |
| MVP / stretch | **MVP.** Stretch: ring-crossing flare on Enter; title glyphs that resolve out of the starfield. |

### Scene 2: The Origin (About)

| Aspect | Plan |
|---|---|
| Purpose | Who you are, in one short paragraph, with a few orienting facts. |
| Visual concept | A small home planet near the Core with a thin atmosphere. A few small orbiting markers represent facts verified in the resumes: NIT Trichy CSE student, IIT Madras BS, violin, leadership. Each is a marker you can select. |
| Camera | Slow orbit-in to a three-quarter view of the planet. Markers pass through frame as you scroll. |
| Interactions | Select a marker (pointer, tap, or its DOM button) to show a one-line fact and a link to its full scene. |
| Information shown | Short bio (to be written from resume facts and approved by you), current focus, location `TBD`. |
| Data fields read | `profile.bio`, `profile.currentFocus`, `profile.location`, `origin.markers[] { id, label, targetSceneId }` |
| Transition in / out | In: from the ring crossing. Out: camera rises above the planet's orbital plane and the two education bodies come into view. |
| Desktop vs mobile | Mobile: markers become a horizontal chip list in the DOM panel. The 3D markers stay visual only. |
| Audio cues | Soft tone when a marker is selected. |
| MVP / stretch | **Stretch.** In the MVP the bio sits in the Arrival panel's second state and in Quick View. Reason: the scene has the least unique content per unit of build effort. |

### Scene 3: Education Galaxy

| Aspect | Plan |
|---|---|
| Purpose | Your two degree programmes, each with its own identity. |
| Visual concept | **NIT Trichy:** a solid terrestrial planet with a ring. Campus-based, physical, the primary degree. **IIT Madras BS (online):** a lattice planet made of light nodes and links, standing for a distributed, online programme. Two completed moons for the Diploma in Programming and the Diploma in Data Science [CONFIRMED], and a third orbit drawn as a dashed path for the BSc level (in progress) [CONFIRMED]. Small satellites near the lattice planet for NPTEL results. |
| Camera | Wide establishing shot of both bodies, then a focus move to each in turn, driven by scroll. |
| Interactions | Select either body for its panel. Moons and satellites are selectable for detail. |
| Information shown | NIT Trichy: B.Tech CSE, 2024 – 2028 (expected), CGPA 8.88 [CONFIRMED]. IIT Madras: BS Data Science and Applications, Pursuing, Diplomas completed [CONFIRMED]. NPTEL: Fundamentals of OOP (IIT Roorkee) 97%, top 1% of learners; Mathematics for Economics 94% [CONFIRMED]. Minor in Management: **[UNVERIFIED], not shown** until you confirm. Class XII / X: Quick View only by default. |
| Data fields read | `education[] { id, institution, programme, start, end, status, grade, gradeAsOf, notes[], visual }`, `certifications[]` |
| Transition in / out | Out: camera banks toward a horizon of three lit stations. |
| Desktop vs mobile | Portrait stacks the two bodies vertically and focuses one at a time. |
| Audio cues | None besides selection tones. |
| MVP / stretch | **MVP** (a simple version: two bodies, two moons, panels). Stretch: lattice planet with animated data pulses. |

### Scene 4: Experience Stations

| Aspect | Plan |
|---|---|
| Purpose | The three internships, in chronological order, with only resume-verified details. |
| Visual concept | Three stations along the path, oldest first. **Assure eServices** (Data Analytics Intern, May 2025 – June 2025): an observation station with flat panels that carry abstract chart glyphs (dashboards). **Sciera Inc** (Winter Intern, Dec 2025 – Jan 2026): a modular lattice of 100+ small instanced modules, 4 lit core modules (task planning, attendance, leave management, shift scheduling), with an older section dimmed to show the PHP → Node.js/Express.js + MongoDB migration. **Genworx.ai** (Winter Intern, Dec 2026 – Jan 2027): a hub with docked agent modules and moving data streams (agentic AI, RAG). All facts [CONFIRMED]. Role titles: see §C discrepancy C-01. |
| Camera | Tracks along the station line. Each station gets a "dock" keyframe: close, slightly low, with the station framed on the right and the panel on the left. |
| Interactions | Select a station or its sub-module (for example a Sciera core module) for its bullet. Each station panel has the DOM list of technologies. |
| Information shown | Organisation, role, dates, 1 to 2 resume bullets, technologies. Genworx is marked "In progress" while its end date is in the future (today is 2026-12-09). |
| Data fields read | `experience[] { id, org, role, start, end, status, bullets[], tech[], visual { archetype, seed, params } }` |
| Transition in / out | Out: camera lifts above the last station and a spiral galaxy fills the frame. |
| Desktop vs mobile | Mobile: one station per screen, panel as a bottom sheet, fewer Sciera modules drawn (instanced count by tier). |
| Audio cues | Faint docking chime on arrival at each station. |
| MVP / stretch | **MVP.** Stretch: animated migration effect on Sciera; live data streams on Genworx. |

### Scene 5: Project Galaxy (the centrepiece)

| Aspect | Plan |
|---|---|
| Purpose | Show the projects with depth: what each is, your role, technologies, links. |
| Visual concept | A procedural spiral galaxy. Each project is a planet placed along the arms, in reverse chronological order from the core outward. Every planet is drawn by **one shared planet shader** with per-project parameters, plus a small set of project-specific satellites (§F.4). Identities below. |
| Camera | Enters above the galactic plane for an establishing view, then dives to each planet in turn. Each planet has an approach keyframe and a "focus" pose. |
| Interactions | Approaching a planet highlights it (rim light up, label fades in). Click, tap or its DOM button focuses it: a cinematic move to its focus pose and an annotation plate with details and links. Esc or "Back to galaxy" returns. |
| Information shown | Title, date, your role, 2 to 3 resume bullets, technologies, repository link and live demo link if present in data (`TBD` until you provide them). |
| Data fields read | `projects[] { id, title, date, role, summary, bullets[], tech[], links { repo?, demo?, caseStudy? }, featured, order, visual { archetype, palette, seed, params }, sources[] }` |
| Transition in / out | Out: camera rises out of the galaxy and stars thin into a sparse constellation field. |
| Desktop vs mobile | Mobile: galaxy at lower particle count, planets focused one at a time with swipe or next/previous buttons, plate as bottom sheet. |
| Audio cues | Subtle approach swell per planet (stretch). |
| MVP / stretch | **MVP** with all resume-confirmed projects. Stretch: per-planet bespoke details (animated trace paths, terrain trails). |

**Project planet identities** (projects confirmed in resumes; dates [CONFIRMED]):

| Project | Visual identity | Satellites / details |
|---|---|---|
| **Megabot: Agentic AI and RAG** (Dec 2026) | A router world. A bright core receives an inbound particle stream (uploaded documents) and splits it: a crystalline faceted lattice on one side (structured, SQL) and a soft cloud on the other (unstructured, vector store). | 4 moons for the 4 agents (Direct Chat, RAG, SQL, Course). A faint trace line lights each routing hop, echoing the live trace panel. |
| **Annvaya Mentoring Platform** (Sep 2026) | A binary system: two companion stars (mentor and student) joined by a filament. | 19 small satellites in 7 orbital bands (19 user stories, 7 epics). The engagement module (messaging, notifications, reviews, announcements, events) as 5 brighter satellites, since that module is the part you built. |
| **Multi-Agent Cinema Demand Intelligence Platform** (Jun 2026, 2-page resume only) | A banded gas giant whose bands ripple with a seasonal wave (time-series forecasting). Light falls on it like a projector beam. | 3 moons: Forecast, Explanation, Recommendation. |
| **Smart MCQ Solver (NLP)** (Mar 2026) | A planet with three concentric orbital tracks that converge to one bright point (three approaches, one ranking). | Three tracks: TF-IDF, Word2Vec + MLP, BERT. |
| **Marketplace Web Application** (Dec 2025, 2-page resume only) | A faceted trading-post world with a docking ring. | Instanced cargo pods moving between the ring and the surface. |
| **Trekking Management Application** (Oct 2025) | A rocky world with displaced mountain terrain. | A thin trail line spiralling up to a summit beacon. |

### Scene 6: Skills Universe

| Aspect | Plan |
|---|---|
| Purpose | Show breadth and how skills connect, with no invented proficiency levels. |
| Visual concept | One constellation per category. Each skill is a star. **Lines between stars are derived from data:** two skills are linked when a project or role in the data lists both. Brightness is the number of projects and roles that list the skill, which is a count from your data and not a rating. |
| Categories | From the resumes [CONFIRMED]: Languages, Frontend, Backend, Databases, AI & ML / AI Engineering, Data, Tools. Your requested "Infrastructure" category would currently contain Git, GitHub, Redis, Celery, Postman (TnP only) and Docker [UNVERIFIED], which is thin. Proposal: name it "Tools & Infrastructure". |
| Camera | Slow drift through the constellations; scroll steps between categories. |
| Interactions | Select a skill: its links light up and the panel lists the projects and roles that used it, as links. Keyboard: a DOM list of all skills, grouped, with the same behaviour. |
| Information shown | Skill name, category, "Used in: …" list. No percentages, no levels, no bars. |
| Data fields read | `skills[] { id, label, category }`, `skillCategories[]`, plus `projects[].tech[]` and `experience[].tech[]` to compute links and usage. |
| Transition in / out | Out: constellations recede; a ring-shaped observatory comes into view. |
| Desktop vs mobile | Mobile: one category at a time, swipe between them. Lines drawn as thin instanced quads at a fixed pixel width. |
| Audio cues | A soft pitched tone per category (stretch). |
| MVP / stretch | **MVP (lite):** constellations, links, DOM list. Stretch: animated link drawing and layout transitions between categories. |

### Scene 7: Achievements (and Leadership)

| Aspect | Plan |
|---|---|
| Purpose | Academic results, competitive programming, GitHub activity and leadership. |
| Visual concept | A slowly turning observatory ring. Each achievement is a "survey plate" on the ring, a flat panel with a light glyph, that turns toward the camera when selected. |
| Recommended improvement | Your resumes have a substantial **Leadership** section (Head, Nittfest Marketing; Manager, Vortex Publicity; Manager, GLnP Orientation; Manager, Festember Events [CONFIRMED]) that the 9-scene plan does not place anywhere. Proposal: include them here as a second arc of plates. |
| Information shown | NPTEL Fundamentals of OOP 97%, top 1% [CONFIRMED]. NPTEL Mathematics for Economics 94% [CONFIRMED]. Wildlife Ecology 99% [CONFIRMED, 2-page resume only]. CGPA 8.88 [CONFIRMED]. LeetCode solved count: `TBD`, editable (230+ is [UNVERIFIED]). GitHub showcase (§H). Leadership roles with dates and one-line descriptions [CONFIRMED]. NCC 'A' certificate, JRC Captain, NSS volunteer [CONFIRMED]. |
| Data fields read | `achievements[]`, `leadership[]`, `integrations.leetcode`, `integrations.github` |
| Transition in / out | Out: the ring's cold light warms; a warm nebula starts to fill the frame. |
| Desktop vs mobile | Mobile: plates become a vertical stack you swipe through; ring rendered as a simple arc. |
| MVP / stretch | **Stretch** for the 3D scene. The content itself is in Quick View from day one. |

### Scene 8: Beyond Technology

| Aspect | Plan |
|---|---|
| Purpose | The person: violin above all, then piano. Visually distinct from the technical scenes. |
| Visual concept | The palette shifts from cold starlight to warm varnish and rosin tones (§K.2). **Four luminous strings** stretch across space, tuned G, D, A, E (196.00, 293.66, 440.00, 659.25 Hz). They vibrate as standing waves. A soft nebula pulses with a slow bowing rhythm. A curved arc of 88 thin bars (a piano keyboard abstracted to light) sits in the background. |
| Camera | Slow lateral glide along the strings, then a pull-back that reveals the arc of keys. |
| Interactions | Hover, tap or keyboard-select a string to pluck it (visual ripple; a sound only if audio is on). |
| Information shown | Classically trained violinist, 10+ years [CONFIRMED]. Piano Grade Certificate holder [CONFIRMED, 2-page and TnP]. "Professional violinist" (your summary) differs from the resume wording, see §C. District-level badminton **[UNVERIFIED], not shown** until confirmed. |
| Data fields read | `interests[] { id, label, description, visual }`, `audio.scenes.beyond` |
| Transition in / out | Out: the strings fade into a single thread of light that leads to the contact station. |
| Desktop vs mobile | Mobile: strings drawn as 4 line meshes with vertex-shader displacement; no nebula volume. |
| Audio cues | Optional: a short violin phrase (ideally your own recording, §I.6). Visuals never depend on audio. |
| MVP / stretch | **Stretch, first in line.** It is the most personal scene and the strongest differentiator, but it needs bespoke visuals and audio. |

### Scene 9: Contact

| Aspect | Plan |
|---|---|
| Purpose | Make contacting you effortless, then close the experience well. |
| Visual concept | A slim relay station with four dishes (email, LinkedIn, GitHub, LeetCode). Selecting a link sends a light pulse from its dish into space. |
| Camera | Approaches the relay, holds, then on reaching the end of the page pulls back over 4 to 6 s to reveal the whole universe with the travelled route lit as a faint line. |
| Interactions | DOM links and buttons are the real controls: "Email me" (mailto), "Copy email", profile links (open in new tab with an accessible label), "Download resume", "Back to the start". |
| Information shown | Email [CONFIRMED]. LinkedIn, GitHub, LeetCode URLs [CONFIRMED from .docx]. Phone: not shown by default (§T). Location and availability `TBD`. |
| Data fields read | `links.*`, `profile.email`, `contact.copy`, `resume.downloads[]` |
| Transition in / out | "Back to the start" scrolls to top (instant under reduced motion); the camera reverses along the route. |
| Desktop vs mobile | Mobile: dishes in a vertical stack, large tap targets in the DOM (≥ 44 × 44 px). |
| Audio cues | Soft transmit tone on link activation. |
| MVP / stretch | **MVP.** Stretch: the route-reveal ending. |

### B.10 MVP vs stretch summary

| Scene | MVP | Why |
|---|---|---|
| 1 Arrival | **MVP** | First impression; sets the visual standard. |
| 3 Education | **MVP** (simple) | Recruiters check education early; cheap to build. |
| 4 Experience | **MVP** | Highest recruiter value. |
| 5 Project Galaxy | **MVP** | Highest recruiter value and the visual centrepiece. |
| 6 Skills | **MVP lite** | Recruiter-relevant; a data-driven constellation is cheap (points and lines). |
| 9 Contact | **MVP** | The conversion point. |
| 8 Beyond Technology | Stretch, priority 1 | Most personal, most bespoke work. |
| 7 Achievements & Leadership | Stretch, priority 2 | Content is visible in Quick View and in scene panels until then. |
| 2 Origin | Stretch, priority 3 | Bio fits in the Arrival panel for MVP. |

The MVP universe still has a continuous flight path: stretch scenes are added as new regions on the existing path without moving the others, because keyframes live in data (`scenes[]`). [ASSUMPTION]

---

## C. Content verification

Sources: **1P** = off-campus 1-page resume, **2P** = off-campus 2-page resume, **TnP** = on-campus NIT Trichy placement resume (Dec 2026), **SUM** = your summary in the prompt. All resume readings are [CONFIRMED] by reading the PDFs on 2026-12-09.

### C.1 Discrepancies that need your decision

| # | Item | What each source says | Proposed default | Your answer |
|---|---|---|---|---|
| C-01 | Genworx.ai role title | SUM: "AI Agent Intern". 1P, 2P: "Winter Intern". TnP: "Winter Internship". | "Winter Intern" (resume wording). | |
| C-02 | Sciera Inc role title | SUM: "Software Development Intern". 1P, 2P: "Winter Intern". TnP: "Winter Internship". | "Winter Intern". | |
| C-03 | Sciera: strength of the migration claim | 1P, 2P: "**Migrated** an enterprise timesheet management platform…". TnP: "**Contributed to the migration** of an enterprise Timesheet management platform…". | "Contributed to the migration" (the more conservative wording, since a portfolio is public). | |
| C-04 | Assure eServices internship label | 1P, 2P: "Data Analytics Intern". TnP: "Summer Internship". SUM: "Data Analytics Intern". | "Data Analytics Intern". | |
| C-05 | Assure tools | 1P: SQL, Python (Pandas, NumPy), Power BI. 2P adds preprocessing, exploratory analysis, decision support. TnP adds Excel. | Use the 2P bullets, add Excel to tech. | |
| C-06 | Annvaya spelling | SUM, 1P, 2P: "**Annvaya**". TnP: "**Anvaya**". | Ask. Default "Annvaya" (3 of 4 sources). | |
| C-07 | Annvaya description | SUM: "RAG-based AI assistant for a mentorship platform". 1P, 2P: backend developer and code reviewer in a 5-member team, built the FastAPI engagement module; no RAG mentioned. TnP: additionally "Developed an AI-powered RAG chatbot using LangChain, LangGraph, vector databases, and LLMs". | Describe the platform and your verified role (backend, engagement module, code review). Include the RAG chatbot only if you confirm you built it, and say whether it was yours or the team's. | |
| C-08 | Megabot description | SUM: "AI/OCR-oriented project". 1P, 2P, TnP: document-routing agentic chat platform with RAG, SQLite + sqlite-vec + FTS5, 4 agents, trace panel. **No OCR in any resume.** | Drop "OCR" unless you confirm it. | |
| C-09 | Megabot and Genworx overlap | 1P, 2P: Genworx internship project is "see Megabot". | Link the Genworx station and the Megabot planet to each other in data (`relatedIds`). Confirm Megabot can be shown publicly (internship work may have confidentiality terms) and whether a public repo or demo exists. | |
| C-12 | Multi-Agent Cinema Demand Intelligence Platform | 2P only (June 2026). Not in 1P or TnP. In SUM. | Show it (it is in a resume and the summary). | |
| C-13 | Trekking Management Application | 1P, 2P, TnP (Oct 2025). **Missing from SUM.** | Show it. | |
| C-14 | Marketplace Web Application | 2P only (Dec 2025). | Show it. | |
| C-15 | Minor in Management | SUM only. **Not in any resume.** | Not shown until confirmed. | |
| C-16 | Frontend: Next.js | SUM lists Next.js. **No resume lists Next.js.** | Not listed until confirmed. Building this portfolio in Next.js will make it true; add it then. | |
| C-17 | Frontend: HTML, CSS | SUM: HTML, CSS. TnP: HTML5, CSS3. Not in 1P, 2P. | Show (TnP confirms). | |
| C-18 | Vue.js | 1P, 2P, TnP list Vue.js. **Missing from SUM.** | Show. | |
| C-19 | Docker | SUM only. **Not in any resume.** | Not shown until confirmed. | |
| C-20 | Postman | SUM and TnP. Not in 1P, 2P. | Show (TnP confirms). | |
| C-21 | AI Engineering: "embeddings", "vector databases" | SUM lists both. TnP mentions "vector databases" (Annvaya). 1P, 2P mention sqlite-vec. "Embeddings" is not named anywhere. | Show "vector databases"; omit "embeddings" unless confirmed. | |
| C-22 | Google ADK, MCP | 1P, 2P, TnP. **Missing from SUM.** | Show. | |
| C-23 | Redis, Celery | 1P, 2P, TnP. **Missing from SUM.** | Show. | |
| C-24 | AI tooling | TnP only: Claude Code, GitHub Copilot, Google Antigravity, VS Code. | Ask whether to list. Default: omit (editor tooling is rarely a differentiator). | |
| C-25 | Data skills | 1P, 2P: Pandas, NumPy, Power BI. TnP adds Excel. SUM has no "Data" group. | Show a "Data" category. | |
| C-26 | ML extras | TnP lists TF-IDF, Word2Vec, Agentic AI as skills. 1P, 2P mention them only inside projects. | Show under AI & ML (they are evidenced by the Smart MCQ Solver). | |
| C-27 | LeetCode count | SUM: "230+ problems solved (editable)". **No resume states a count.** | Store as `TBD` editable value; you supply the current number and an "as of" date. | |
| C-28 | Violin | SUM: "**Professional** violinist, 10+ years". 1P, 2P, TnP: "**Classically trained** violinist (10+ years)". | "Classically trained violinist, 10+ years". | |
| C-29 | Piano | SUM, 2P, TnP: Piano Grade Certificate holder. Not in 1P. | Show. Grade level `TBD` if you want it shown. | |
| C-30 | Badminton | SUM only: "District-level badminton player". **Not in any resume.** | Not shown until confirmed. | |
| C-31 | Wildlife Ecology 99% | 2P only ("Scored 99% in the course Wildlife Ecology"; not labelled NPTEL). | Ask whether to show and the issuing platform. Default: Quick View only. | |
| C-32 | Leadership roles | 1P: Nittfest, GLnP, Vortex. 2P, TnP: also Festember. **None in SUM.** | Show all four (§B Scene 7). | |
| C-33 | NCC, JRC, NSS | 1P: NCC only. 2P, TnP: NCC 'A', JRC Captain, NSS volunteer. Not in SUM. | Show in Achievements / Beyond as one line. | |
| C-34 | Class XII and X | 1P, 2P, TnP: XII 95.0% (CBSE, 2024), X 97.8% (CBSE, 2022); 2P and TnP add school names. | Quick View only, without school names unless you want them. | |
| C-35 | B.Tech end date | 1P, 2P: "2024 – 2028 (expected)". TnP: "2024-Present". | "2024 – 2028 (expected)". | |
| C-36 | Megabot title | 1P, 2P: "Megabot: Agentic AI and RAG". TnP: "Megabot \| Agentic AI". | "Megabot". Subtitle "Agentic AI and RAG". | |
| C-37 | Phone number | On 1P and 2P. | Not published on the site. The downloadable resume issue is decision T-05. | |
| C-38 | CGPA | 8.88 on all three. It will change each semester. | Store with an `asOf` date and update it with each new resume. | |

### C.2 Confirmed content (consistent across sources, used as-is)

| Area | Content | Sources |
|---|---|---|
| Name | Abhinav Anand | 1P, 2P, TnP [CONFIRMED] |
| Education | B.Tech CSE, NIT Trichy, 2024 – 2028 (expected), CGPA 8.88. BS Data Science and Applications, IIT Madras, Pursuing; Diploma in Programming and Diploma in Data Science completed; now at BSc degree level. | 1P, 2P, TnP [CONFIRMED] |
| Genworx.ai | Dec 2026 – Jan 2027. Agentic AI applications with LangChain, LangGraph, Google ADK, MCP, RAG pipelines; end-to-end document-routing chat platform with agent selection and custom tools. | 1P, 2P, TnP [CONFIRMED] |
| Sciera Inc | Dec 2025 – Jan 2026. Timesheet platform, 1,000+ daily users, PHP → Node.js/Express.js + MongoDB, 100+ module codebase, 4 core modules, RESTful APIs, Angular integrations. | 1P, 2P, TnP [CONFIRMED] (wording C-03) |
| Assure eServices | May 2025 – June 2025. SQL, Python (Pandas, NumPy), Power BI dashboards. | 1P, 2P, TnP [CONFIRMED] |
| Megabot | Dec 2026. React + FastAPI; routes uploads to structured or unstructured stores; SQLite with sqlite-vec and FTS5; 4 agents (Direct Chat, RAG, SQL, Course); free OpenRouter models (1P, 2P); live trace panel. | 1P, 2P, TnP [CONFIRMED] |
| Annvaya | Sep 2026. 5-member team; IIT Madras BS Software Engineering project; 19 user stories across 7 epics; FastAPI engagement module with automated tests; backend developer and code reviewer. | 1P, 2P (TnP partly) [CONFIRMED] |
| Smart MCQ Solver | Mar 2026. TF-IDF retrieval, Word2Vec + MLP, BERT semantic classification; ranking pipelines; out-of-fold MAP@3 of ~0.996; W&B tracking. | 1P, 2P, TnP [CONFIRMED] |
| Cinema Demand platform | Jun 2026. 3 agents (Forecast, Explanation, Recommendation); LightGBM, XGBoost; lag, rolling, EWM, seasonality features; time-series split CV; hyperparameter optimisation; explainable AI and LLM reasoning. | 2P [CONFIRMED] |
| Trekking app | Oct 2025. Flask + Vue.js, RBAC, REST APIs, dashboards, Redis caching, Celery jobs. | 1P, 2P, TnP [CONFIRMED] |
| Marketplace app | Dec 2025. Angular, Node.js, MySQL (Sequelize), JWT, Google Gemini API, analytics dashboards. | 2P [CONFIRMED] |
| NPTEL | Fundamentals of OOP (IIT Roorkee) 97%, top 1%; Mathematics for Economics 94%. | 1P, 2P, TnP [CONFIRMED] |
| Interests | Classically trained violinist, 10+ years; NCC 'A' certificate. | 1P, 2P, TnP [CONFIRMED] |

### C.3 Content rules

1. No metric, responsibility, date or link appears on the site unless it is in this table as confirmed or you supply it. [ASSUMPTION] rule proposed by the prompt.
2. Each content record carries a `sources` field (`"1P" | "2P" | "TnP" | "user"`) so any claim can be traced. [ASSUMPTION]
3. Ongoing items (Genworx, Megabot, IIT Madras BS) carry `status: "in-progress"`. The UI derives "In progress" from it and from today's date rather than from hard-coded text. [ASSUMPTION]

---

## D. Technical architecture

### D.1 The stack, why each part is needed, and what could be dropped

| Technology | Why it is needed | Keep, drop or swap | Label |
|---|---|---|---|
| **Next.js (App Router)** | Server-rendered semantic content for SEO and the no-WebGL path; static generation; `next/font`; metadata, sitemap and OG routes; build-time data fetching for GitHub. | **Keep** (required by CLAUDE.md). | [CONFIRMED] required |
| **React 19** | Required by Next 16, R3F 9 and drei 10. | **Keep.** | [CONFIRMED] peers |
| **TypeScript (strict)** | Typed content schema, typed shader uniforms, safer refactors. | **Keep, on 6.0.x, not 7.x** (see D.6 risk R-V3). | [CONFIRMED] peer range |
| **three.js** | The renderer: real geometry, lighting, materials, shaders. | **Keep.** | [CONFIRMED] required |
| **React Three Fiber** | The only React integration allowed by CLAUDE.md; declarative scene graph, `useFrame`, pointer events. | **Keep.** | [CONFIRMED] required |
| **Drei** | Tested helpers: `PerformanceMonitor`, `Detailed` (LOD), `Instances`, `useTexture`, `useProgress`, `Preload`, `shaderMaterial`. | **Keep**, named imports only. | [ASSUMPTION] subset |
| **GSAP + ScrollTrigger + `@gsap/react`** | Timeline-based cinematic sequencing; scroll-to-progress mapping with labels; `gsap.matchMedia()` for reduced motion and breakpoints; `useGSAP` cleanup. Free including plugins (gsap.com/pricing). | **Keep.** | [CONFIRMED] licence |
| **Lenis** | Smooth wheel scrolling on desktop so the DOM panels glide in step with the damped camera. Without it, panels jump in wheel-notch steps while the camera glides, and the two layers visibly disagree. | **Keep for fine pointers (mouse, trackpad) only.** Native scroll on touch. Drop entirely if the Phase 2 spike shows camera damping alone looks coherent. | [ASSUMPTION] |
| **Tailwind CSS v4** | Fast, consistent DOM styling from tokens; zero runtime; create-next-app default. | **Keep.** Swap option: CSS Modules, if you prefer plain CSS. | [ASSUMPTION] |
| **zustand** | Small store with selectors and `getState()` for reads inside `useFrame`. Already a dependency of R3F and drei. | **Keep** (CLAUDE.md names it). | [CONFIRMED] dep of R3F/drei |
| **@react-three/postprocessing** | Bloom for the high tier. | **Defer** to the polish phase and high tier only. MVP glow comes from additive sprites and Fresnel rims. Avoids pinning `three` early (risk R-V2). | [ASSUMPTION] |
| **howler.js** | Audio convenience. | **Drop.** Last published 2023 [CONFIRMED npm]. The Web Audio API covers what is needed (§I) with no dependency. | [ASSUMPTION] |
| **maath** | Damping helpers. | **Drop as a direct dependency.** `THREE.MathUtils.damp` plus a tiny vector helper is enough. | [ASSUMPTION] |
| **detect-gpu** (via drei `useDetectGPU`) | GPU tier guess. | **Do not use at runtime in the MVP.** Last published Feb 2025 [CONFIRMED npm], so its benchmark data ages, and by default it may fetch benchmark data from a CDN [ASSUMPTION, verify]. Use heuristics plus measured frame rate (§L.3). | [ASSUMPTION] |

### D.2 How the parts interact: one loop, one scroll source, one camera state

```
           ┌──────────── gsap.ticker (the only requestAnimationFrame) ────────────┐
           │                                                                     │
 wheel ──► Lenis.raf(time)  ──scroll event──►  ScrollTrigger.update()            │
 (desktop)      │                                  │                             │
 touch ──► native scroll ────────────────────────► │  (ScrollTrigger listens     │
                                                   │   to native scroll on touch) │
                                                   ▼                             │
                              master timeline (scrubbed) tweens cameraRig.progress
                              focus controller (GSAP tweens) writes cameraRig.focus*
                              pointer handler writes cameraRig.pointer           │
                                                   │                             │
           ├── renderGate: should the canvas draw this tick? ────────────────────┤
           │      yes ─► R3F advance(timestamp) ─► useFrame subscribers           │
           │                 CameraRig reads cameraRig (never React state),       │
           │                 damps the camera by delta, objects animate by delta  │
           │      no  ─► skip (tab hidden, canvas offscreen, Quick View,          │
           │             reduced-motion idle, low-power pause)                    │
           └─────────────────────────────────────────────────────────────────────┘
```

**Recommended loop ownership [ASSUMPTION, to prove in the Phase 2 spike]:**

- **GSAP's ticker is the master loop.** DOM animation must keep running when the canvas is paused (Quick View, offscreen, reduced motion), so the master cannot be R3F's loop.
- **R3F runs with `frameloop="never"`** and is stepped by `advance(timestamp)` from a ticker callback. The `threejs-react-three-fiber` skill says `advance` takes a time in seconds and that milliseconds make `useFrame`'s delta 1000 times too large. GSAP's ticker passes seconds. Verify against the installed R3F version in the spike.
- **Lenis is stepped from the same ticker** (`lenis.raf(time * 1000)`, `autoRaf: false`, `gsap.ticker.lagSmoothing(0)`, `lenis.on('scroll', ScrollTrigger.update)`), exactly as the Lenis README shows. [CONFIRMED pattern]
- **`renderGate`** replaces `frameloop="demand"`. In `never` mode, drei's `invalidate()` calls do nothing, so the gate exposes its own `requestFrame()` and a `continuous` flag. Nothing in this design relies on drei controls that call `invalidate()` (no OrbitControls).
- **Fallback if the spike fails:** R3F owns the loop (`frameloop="always"`), GSAP's own ticker is removed (`gsap.ticker.remove(gsap.updateRoot)`) and stepped inside a `useFrame`, and a small separate ticker runs only while the canvas is unmounted. Either way there is exactly one active rAF at a time.

### D.3 Canvas integration with Next.js

| Topic | Decision | Label |
|---|---|---|
| Server vs client | `app/page.tsx` is a Server Component that renders every section's content as semantic HTML from the data files. | [ASSUMPTION] |
| Client boundary | `components/canvas/CanvasHost.tsx` is `"use client"` and loads `Experience` with `next/dynamic(..., { ssr: false })`. That call must live in a Client Component, per the Next.js lazy-loading guide. | [CONFIRMED] rule |
| When the 3D chunk loads | After first paint and only if: WebGL2 is available, the user has not chosen Quick View, and the device is not in the low-power tier with Save-Data on. In that last case a "Load 3D universe" button is shown instead. | [ASSUMPTION] |
| One persistent canvas vs one per section | **One persistent canvas**, `position: fixed`, full viewport, `aria-hidden="true"`, behind the document. Reasons: one WebGL context (mobile browsers cap contexts), shared GPU resources, continuous camera across scenes. | [ASSUMPTION] |
| Hydration | The canvas host renders a static poster (the same element as the no-WebGL fallback, §J.5) during SSR. No layout shift when the canvas mounts, because it is fixed and out of flow. | [ASSUMPTION] |
| Routes | `/` (universe), `/quick` (Quick View, zero three.js code), plus generated `sitemap.xml`, `robots.txt`, OG image. Section deep links are `/#projects`, `/#experience`, and so on, not separate routes, so the canvas never remounts. | [ASSUMPTION] |
| Next 16 specifics | Turbopack is the default bundler; `next lint` no longer exists, so the ESLint CLI runs directly; React Compiler stays **off** initially (its auto-memoisation interacting with ref mutation inside `useFrame` is untested here). | [CONFIRMED] Next 16 facts; compiler choice [ASSUMPTION] |
| Shaders | GLSL kept as TypeScript template strings (`shaders/*.ts`), which CLAUDE.md allows. Avoids configuring a raw `.glsl` loader for Turbopack. | [ASSUMPTION] |

### D.4 Scroll drives the camera (summary; full design in §G)

1. Each scene has a DOM `<section>` whose height sets its scroll length (for example 200 to 300 vh for the Project Galaxy, 120 vh for Contact). Heights come from `scenes[].scrollLength`. [ASSUMPTION]
2. One ScrollTrigger spans the whole journey with `scrub: true` and drives one master GSAP timeline. The timeline has a label per scene and tweens `cameraRig.progress` and per-scene parameters. [ASSUMPTION]
3. Within each scene's segment, the first part is the **flight** and the rest is the **dwell**, where the camera barely moves so the panel can be read. [ASSUMPTION]
4. `CameraRig` turns `progress` into a target pose from data keyframes and damps the actual camera toward it by `delta`. Damping is what makes it feel like travel, and it keeps moves interruptible. [ASSUMPTION]

### D.5 State management

| Store / object | Holds | Written by | Read by | Label |
|---|---|---|---|---|
| `cameraRig` (plain mutable module object, not React state) | `progress`, `focusTargetId`, `focusBlend`, `pointer {x,y}`, `mode` | ScrollTrigger, focus controller (GSAP tweens), pointer handler | `CameraRig` in `useFrame` | [ASSUMPTION] |
| `useJourneyStore` (zustand) | `activeSceneId`, `focusedObjectId`, `panelOpen`, `mode: "travel" \| "focus"` | ScrollTrigger `onToggle`, selection handlers | DOM HUD, nav indicator (selectors) | [ASSUMPTION] |
| `useSettingsStore` (zustand + `persist` to localStorage) | `audioEnabled`, `volume`, `qualityOverride`, `motionOverride` | Settings UI | Audio engine, quality manager, animation setup | [ASSUMPTION] |
| `useEnvStore` (zustand) | `webglSupport`, `systemReducedMotion`, `qualityTier` (resolved), `pointerType`, `saveData` | Capability detection, `matchMedia` listeners, PerformanceMonitor | Everyone | [ASSUMPTION] |
| `useLoadStore` (zustand) | Loading stages and errors | Loader steps | Loading HUD | [ASSUMPTION] |

Rule: anything read every frame is read with `getState()` or from `cameraRig` inside `useFrame`, never through React state. No `setState` inside `useFrame`. [CONFIRMED CLAUDE.md rule]

### D.6 Version compatibility matrix

Checked on 2026-12-09 against the npm registry (`npm view`). "Latest" is the `latest` dist-tag. [CONFIRMED] for every version and peer range shown.

| Package | Latest | Recommended | Key peer / engine constraints | Notes |
|---|---|---|---|---|
| `next` | 16.5.1 | `~16.5.1` | Node ≥ 20.9; React `^18.2 \|\| ^19` | Local Node is v22.15.0, which satisfies it. |
| `react`, `react-dom` | 19.3.1 | `~19.3.1` | R3F 9.8.2 requires `react >=19 <19.4` | **Pin below 19.4** until R3F widens its range. |
| `typescript` | **7.0.2** | **`~6.0.3`** | `eslint-config-next` 16.5.1 requires `typescript >=4.8.4 <6.1.0`; Next requires ≥ 5.1 | TS 7 is outside the ESLint config's range. |
| `@types/react` | 19.3.3 | `~19.3.3` | | |
| `three`, `@types/three` | 0.187.0 | `~0.187.0` | `postprocessing` 6.39.6 requires `three >=0.168 <0.188` | Skills target r186. Know r182/r183 deprecations: `PCFSoftShadowMap`, `THREE.Clock`. |
| `@react-three/fiber` | 9.8.2 | `~9.8.2` | `three >=0.156`; React `>=19 <19.4` | v10 exists only as alpha/beta/canary. Do not use. |
| `@react-three/drei` | 10.7.9 | `~10.7.9` | React `^19`; `three >=0.159`; fiber `^9` | v11 is alpha. Do not use. |
| `@react-three/postprocessing` | 3.2.2 | `~3.2.2` (polish phase) | fiber `>=9.7`; `postprocessing ^6.36` | |
| `postprocessing` | 6.39.6 | `~6.39.6` (polish phase) | `three >=0.168 <0.188` | Upgrading three to 0.188 waits for a postprocessing release. |
| `gsap` | 3.15.1 | `~3.15.1` | | 4.0 is in beta. Stay on 3.x. |
| `@gsap/react` | 2.1.2 | `~2.1.2` | `gsap ^3.12.5`; React `>=17` | |
| `lenis` | 1.3.30 | `~1.3.30` | React `>=17` (for `lenis/react`) | 2.0 is a dev tag. Stay on 1.x. |
| `tailwindcss`, `@tailwindcss/postcss` | 4.3.5 | `~4.3.5` | | v4 is CSS-first (`@theme`). |
| `zustand` | 5.1.0 | `~5.1.0` | React `>=18` | Already pulled in by R3F and drei. |
| `eslint-config-next` | 16.5.1 | match `next` | `eslint >=9`; TS `<6.1.0` | |
| `r3f-perf` | 7.2.3 | dev only, optional | fiber `>=8` | Last published Nov 2024. Prefer drei's `StatsGl` (drei depends on `stats-gl`) if r3f-perf misbehaves with R3F 9 [ASSUMPTION]. |
| `leva` | 0.10.1 | dev only, optional | React 18/19 | For tuning keyframes and shader params during development. |

**Version risks found**

| ID | Risk | Mitigation |
|---|---|---|
| R-V1 | R3F 9.8.2 caps React at `<19.4`. A routine `npm update` to React 19.4 would break the peer range. | Pin `~19.3.x`. Add a CI step running `npm ls` to fail on peer conflicts. |
| R-V2 | `postprocessing` caps three at `<0.188`. | Pin `~0.187.0`. Post-processing deferred to the polish phase, so the pin only matters from then. |
| R-V3 | TypeScript's `latest` is 7.0.2, outside `eslint-config-next`'s range. | Pin `~6.0.3`. Re-check at each Next upgrade. |
| R-V4 | Skills target three r186; recommended r187. | Small gap. Check the r187 changelog during the Phase 2 spike. |
| R-V5 | Next 16.2 to 16.5 release notes were not read for this blueprint. | Read them at scaffold time, before relying on caching APIs. |
| R-V6 | Major versions in pre-release (R3F 10, drei 11, GSAP 4, Lenis 2). | Do not adopt during this build. Revisit after launch. |

### D.7 Bundle and code-splitting strategy [ASSUMPTION]

| Chunk | Contents | Loaded when |
|---|---|---|
| Route `/` HTML + CSS | All content as server-rendered HTML; Tailwind CSS; fonts via `next/font` (self-hosted, subset). | Immediately. |
| DOM client islands | Nav, HUD, settings, quality and motion detection, GSAP core + ScrollTrigger + `@gsap/react`, Lenis. | Immediately, but small. |
| `experience` (dynamic, `ssr: false`) | three, R3F, drei helpers used, `CameraRig`, starfield, Arrival region. | After first paint, if eligible (§D.3). |
| `region-*` (one per scene region) | Each region's objects and shaders (`React.lazy` inside the canvas). | When the camera is within one region of it; the next region is prefetched. |
| `audio` | Audio engine. Audio files are fetched separately. | Only after the user turns sound on. |
| `postfx` | `@react-three/postprocessing` + `postprocessing`. | Polish phase, high tier only. |
| `/quick` | Content HTML + CSS + resume link. No three, no GSAP, no Lenis. | On navigation. |

Rules: named imports only from `three` and `@react-three/drei` (CLAUDE.md). Run the bundle analyser on every phase exit (§N).

---

## E. Technology and dependency recommendations

### E.1 Runtime dependencies (install in Phase 1 / Phase 2)

| Package | Why |
|---|---|
| `next`, `react`, `react-dom` | Framework (required). |
| `three` | Renderer (required). |
| `@react-three/fiber`, `@react-three/drei` | React integration and helpers (required). |
| `gsap`, `@gsap/react` | Timelines, scroll mapping, reduced-motion handling (required). |
| `lenis` | Desktop smooth scroll (decision T-08). |
| `zustand` | Stores (named in CLAUDE.md; already a transitive dependency). |
| `tailwindcss`, `@tailwindcss/postcss` | DOM styling (decision T-12). |

### E.2 Deferred runtime dependencies

| Package | Phase | Why |
|---|---|---|
| `@react-three/postprocessing`, `postprocessing` | Polish (Phase 9) | Bloom on the high tier only (decision T-09). |

### E.3 Development dependencies (each needs your approval, §T)

| Package | Why | Label |
|---|---|---|
| `typescript` `~6.0.3`, `@types/react`, `@types/three` | Types. | [CONFIRMED] versions |
| `eslint`, `eslint-config-next` | Lint (Next 16 removed `next lint`). | [CONFIRMED] |
| `vitest` | Unit tests for procedural generators, data validation, camera keyframe maths. | [ASSUMPTION] version to check in Phase 1 |
| `@playwright/test`, `@axe-core/playwright` | End-to-end and automated accessibility checks, reduced-motion and no-WebGL emulation. | [ASSUMPTION] |
| `@lhci/cli` | Lighthouse CI budgets. | [ASSUMPTION] |
| `@gltf-transform/cli` (run with npx, not installed) | Only if a Blender model is added (§P). | [ASSUMPTION] |
| `leva`, `r3f-perf` (optional) | Live tuning and in-scene performance overlay in development. | [ASSUMPTION] |

### E.4 Explicitly not adding

`howler`, `maath` (direct), `detect-gpu` (direct), `framer-motion` (GSAP covers it), a CMS (typed data files are enough), any analytics SDK (§M.7), `@react-three/rapier` (no physics needed). [ASSUMPTION]

---

## F. Three.js / R3F engineering plan (Proposal, [ASSUMPTION] unless marked)

### F.1 Principles

1. **Procedural first.** The MVP needs no downloaded 3D models and no large textures. Everything is generated from seeds and data, which keeps transfer small and the look coherent.
2. **Few programs, many parameters.** One planet shader serves every planet through uniforms. Shared geometries and materials are created once at module level or in `useMemo`. (Three caches compiled programs by shader source, so planets with the same shader share one program.) [CONFIRMED three behaviour, per `threejs-performance`]
3. **Move work to the GPU.** Orbits, galaxy rotation, star twinkle and string vibration happen in vertex shaders from per-instance attributes and a time uniform. No per-object CPU updates per frame.
4. **Pure generators.** Every generator (`generateGalaxy(seed, params)`, `generateStarfield(seed, params)`, `generateConstellationLayout(seed, skills, links)`) is a pure function returning typed arrays, unit-tested outside React (CLAUDE.md). [CONFIRMED rule]
5. **No shadow maps.** In space, cast shadows are rarely visible and each shadow-casting light re-draws its casters [CONFIRMED per `threejs-performance`]. Planet day/night terminators come from the shader's light term.
6. **All text is DOM.** No troika SDF text in the scene: better accessibility, crisp type, smaller bundle.

### F.2 Element-by-element approach

| Element | Approach | Why |
|---|---|---|
| **Starfield** | `THREE.Points` + `BufferGeometry` from `generateStarfield`; small custom `ShaderMaterial` (size attenuation, per-star colour from spectral class, twinkle in the vertex shader). 2 to 3 depth shells for parallax. | One draw call per shell. drei `<Stars>` is fine for the Phase 2 spike; the custom version adds seeded, spectral colours. |
| **Project galaxy** | `Points` from `generateGalaxy(seed, arms, radius, spin, randomness, coreColor, edgeColor)`; differential rotation computed in the vertex shader from radius and `uTime`; additive blending, `depthWrite: false`. | Hundreds of thousands of points in one call, zero CPU cost per frame. Patterns from `particles-gpu` (with R3F 9 `bufferAttribute args`). |
| **Distant galaxies** | 2 to 3 camera-facing quads; a procedural spiral texture rendered once at load into a small render target. | Background detail for almost no cost. |
| **Nebula** | Large additive quads with domain-warped FBM noise (`shader-noise`). High tier: live shader, 4 octaves, slow drift. Medium and low: the same shader rendered once into a 512 or 1024 texture, then drawn as a static texture with UV drift. | No ray-marched volumes: fill rate is the main mobile cost [CONFIRMED per `threejs-performance` fill-rate section]. |
| **Background** | Solid deep colour + starfield shells + nebula layers. No skybox image in the MVP. | Zero download. Optional KTX2 skybox as stretch (§P). |
| **The Core (Scene 1)** | Two thin `TorusGeometry` rings, an emissive basic material with a Fresnel rim shader, sprites at the crossing points. | Simple geometry; strong silhouette. |
| **Planets** | Shared `SphereGeometry` at two or three detail levels via drei `<Detailed>` (LOD); one `PlanetMaterial` (`ShaderMaterial` built with drei `shaderMaterial`) with uniforms: three-colour palette, noise scale and octaves, band frequency and warp, terrain displacement amount, key-light direction, highlight amount. Atmosphere: a slightly larger back-face sphere with an additive Fresnel shader. | One shader, six distinct identities (§B Scene 5). Built-in `MeshStandardMaterial` cannot do banded, warped or crystalline surfaces without `onBeforeCompile` patches, which are more brittle than one small shader. |
| **Rings** | `RingGeometry` with radial UVs and a procedural band shader. | Cheap, distinctive. |
| **Moons and satellites** | One `InstancedMesh` per region (shared low-poly sphere), per-instance attributes for orbit radius, speed, phase, inclination and colour; positions computed in the vertex shader. | Dozens of bodies in one draw call; no CPU orbit maths. |
| **Orbit paths, constellation links** | Merged `LineSegments` per region (1 px lines), or drei `Line` (fat lines) only where width must stay constant on high-DPR screens. | One or few draw calls. |
| **Stations (Scene 4)** | Composed from primitives (boxes, cylinders, tori), baked into one geometry per material with `BufferGeometryUtils.mergeGeometries`. Sciera's 100+ modules: one `InstancedMesh`, 4 highlighted by instance colour. | About 2 to 4 draw calls per station. A Blender model is a stretch option (§P). |
| **Skill constellations** | `Points` for skills + one `LineSegments` geometry for links computed from project and role data. DOM labels projected for the active category only. | Data-driven, cheap, readable. |
| **Achievement plates** | Instanced planes; glyphs from one runtime-generated canvas texture atlas. | One draw call; no image downloads. |
| **Violin strings (Scene 8)** | 4 long thin ribbons (`PlaneGeometry` with many length segments); standing-wave displacement in the vertex shader (`uAmplitude[4]`, `uFrequency[4]`). With audio on, an `AnalyserNode` feeds amplitudes; with audio off, a precomputed envelope from data drives them. | Visuals never depend on sound. |
| **Piano arc** | One `InstancedMesh` of 88 thin boxes on an arc. | One draw call. |
| **Megabot routing stream** | `Points` whose positions follow curves computed in the shader from a per-particle phase. | Animated flow with no CPU updates. |
| **Route-reveal ending** | A line along the camera path curve; reveal by animating `geometry.setDrawRange`. | Trivial cost. |

### F.3 Lighting and materials

| Topic | Plan |
|---|---|
| Lights | One directional key light per region (the region's "star"), low hemisphere fill. Custom shaders read the key direction from a shared uniform, so built-in and custom materials agree. |
| Environment | Stations that need metallic reflections use drei `<Environment>` with `<Lightformer>` children, baked once at low resolution (64 to 128). WebGL renderer only (the skill notes this form has issues on the WebGPU fallback, which is not used here). |
| Tone mapping | R3F's default ACES Filmic [CONFIRMED R3F default]. Evaluate AgX in the spike to see which keeps the spectral accent colours truer. |
| Material sharing | Module-level material instances per kind; per-object variation through uniforms or instance attributes. No materials created inside loops (CLAUDE.md). |
| Precision | `mediump` where possible on the low tier; short fragment shaders; no derivatives extension needed. |
| Renderer | WebGL2 via R3F's default `WebGLRenderer`. Not WebGPU: `postprocessing` and several drei helpers are WebGL-only or have WebGPU caveats [CONFIRMED per `threejs-react-three-fiber` skill], and WebGL2 has the broadest device support. |

### F.4 Interaction: raycasting, selection, object interaction

| Topic | Plan |
|---|---|
| What can be picked | Only invisible low-poly proxy spheres (one per selectable object) on layer 1. Points clouds and decoration are never raycast. [CONFIRMED technique per `threejs-performance`] |
| Event wiring | Canvas `eventSource` = the page wrapper that holds both canvas and DOM, `eventPrefix="client"` so pointer coordinates stay right while the document scrolls [CONFIRMED props per R3F Canvas docs]. Proxy handlers ignore events whose native target is an interactive DOM element, so clicking a DOM button never also selects a planet behind it. |
| Hover | Raycast on pointer move only when the pointer is fine (mouse) and the page is not mid-scroll; throttled to the frame. Hover raises the object's `uHighlight` (GSAP tween) and shows its projected DOM label; `cursor: pointer` on the wrapper. |
| Select | Click or tap (pointer travel under 10 px and under 300 ms, to separate taps from scrolls) → `focusedObjectId` in the store → focus controller (§G.4). |
| DOM equivalent | Every selectable object has a real `<button>` in its section ("Focus on Megabot"). Keyboard and screen-reader users never need the canvas. |

### F.5 Scene regions, transitions and memory

| Topic | Plan |
|---|---|
| Region mounting | Each scene region is a lazily loaded component. Mounted: the current region and its neighbours. Others are unmounted, and their generated geometries and textures are disposed (R3F disposes JSX-created objects on unmount; manually created render targets and textures are disposed explicitly) [CONFIRMED R3F disposal rules per skill]. |
| Visibility | Regions outside the camera's far plane are culled automatically; mounted but distant regions also get `visible = false` to skip their CPU traversal. |
| Fades | Each region material has a `uFade` uniform, tweened as the camera enters and leaves, so objects never pop. |
| Shader warm-up | After a region mounts, `renderer.compileAsync(scene, camera)` compiles its programs before it comes into view, avoiding first-sight stalls [CONFIRMED API per `threejs-performance`]. |
| Context loss | Listen for `webglcontextlost` / `webglcontextrestored`. On loss: pause the render gate, show the poster and a "Restore 3D" button; on restore, remount the canvas. After two losses in one session, stay on the DOM experience (§M.6). |

### F.6 Post-processing

| Tier | Plan |
|---|---|
| MVP, all tiers | None. Glow from additive sprites, Fresnel rims and HDR-ish emissive colours under tone mapping. |
| Polish, high tier only | `@react-three/postprocessing`: Bloom (mipmap blur, high luminance threshold so only emissive cores bloom) + Vignette. Effects merge into one pass via `postprocessing`'s EffectPass [CONFIRMED per README]. Canvas antialiasing handled by the composer's multisampling. |
| Medium, low, mobile | None (CLAUDE.md: no heavy post-processing on mobile). |

---

## G. Camera and navigation architecture (Proposal, [ASSUMPTION] unless marked)

### G.1 The single source of truth

- **Camera state lives in one object: `cameraRig`** (`lib/animation/cameraRig.ts`), a plain mutable object. Writers: ScrollTrigger (progress), the focus controller (focus fields), the pointer handler (pointer), the intro timeline (intro blend). Exactly one reader moves the camera: the `CameraRig` component in `useFrame`.
- **The single loop is `gsap.ticker`** (§D.2).
- **Keyframes are data.** `scenes[].camera = { landscape: { position, target, fov }, portrait: { position, target, fov }, focusPoses? }`, plus optional control points between scenes. Changing the journey means editing data, not code.

### G.2 Composing the camera pose each frame

```
railPose    = poseOnPath(progress)                       // from scroll
focusPose   = poseFraming(focusedObject, aspect)          // from selection
basePose    = blend(railPose, focusPose, focusBlend)       // position lerp, orientation slerp
targetPose  = basePose ⊕ pointerOffset (≤ 3°, damped)      // fine pointers only, off under reduced motion
camera      = damp(camera, targetPose, lambda, delta)      // frame-rate independent
```

- **Path:** a `CatmullRomCurve3` through scene keyframe positions, sampled by arc length, and a second curve for the look-at target. [ASSUMPTION]
- **Flight and dwell:** the master timeline gives each scene's segment a flight part and a dwell part with GSAP eases, so the camera lingers where text is read. [ASSUMPTION]
- **Damping:** `THREE.MathUtils.damp` (exponential, scaled by `delta`), which gives smooth, interruptible moves with no linear cuts (CLAUDE.md). [CONFIRMED rule]
- **Framing:** focus distance = object radius ÷ sin(fov ÷ 2) × margin, with the object offset to the side opposite the panel. In portrait the vertical FOV is widened to keep horizontal coverage, clamped (§L.4).

### G.3 Initial cinematic

On load the intro timeline tweens `cameraRig.introBlend` from 0 to 1 over about 6 s, a slow push-in. It is **interruptible**: any scroll, key press or click kills it and the camera damps to the rail pose from wherever it is. It never blocks reading or scrolling. Under reduced motion there is no intro; the camera starts at the Arrival still.

### G.4 Precedence between scroll, focus, pointer and intro

| Input | Priority | Rule |
|---|---|---|
| Scroll (wheel, touch, keyboard, scrollbar, nav link) | 1, highest | Never blocked or hijacked. Always moves the document. If the camera is in focus mode, accumulated scroll beyond 15 % of the viewport height releases focus. |
| Focus (click, tap, DOM button) | 2 | Temporary overlay on the rail. Released by Esc, the close button, "Back to …", clicking empty space (`onPointerMissed`), or scroll as above. Release tweens `focusBlend` to 0 over about 0.8 s, back to the rail pose for the *current* scroll position. |
| Pointer parallax | 3 | Additive, small, damped. Disabled while focused, on touch, and under reduced motion. |
| Intro | 4, lowest | Yields to anything. |

**Handing control back and forth:** because the camera is always `damp(current, target)`, switching control only changes the target. There is never a jump and never a "wait until the animation finishes". [ASSUMPTION]

### G.5 How ScrollTrigger and R3F coordinate

1. DOM sections exist from the server render, so ScrollTriggers are created on mount in page order (or with `refreshPriority`) [CONFIRMED best practice per `gsap-scrolltrigger`].
2. The master ScrollTrigger (`scrub: true`) writes `cameraRig.progress` through the timeline; per-section ScrollTriggers with `onToggle` set `activeSceneId` in the store (for the nav indicator and region mounting).
3. `ScrollTrigger.refresh()` runs after fonts load (`document.fonts.ready`), after the canvas mounts, and after any data-driven layout change. Viewport resizes refresh automatically [CONFIRMED].
4. R3F never reads scroll directly; it reads `cameraRig` in `useFrame`.
5. All GSAP work is created in `useGSAP` scopes (automatic cleanup) and plugins are registered once at module level on the client (CLAUDE.md). [CONFIRMED rule]

### G.6 Navigation UI

| Element | Plan |
|---|---|
| Route map (primary navigation) | A slim vertical line at the left edge (desktop) with one node per scene, in journey order. It is a real `<nav>` with links to `#arrival`, `#education`, and so on. The current scene's link has `aria-current="location"` and its node is lit. Numbering is used here because the scenes really are a sequence. |
| Jump behaviour | A link scrolls to the section (Lenis `scrollTo` with a duration capped at 2.5 s on desktop; native smooth or instant elsewhere; instant under reduced motion), then moves keyboard focus to the section heading (`tabindex="-1"`). The camera follows the scroll like any other scroll. |
| Previous / next scene | Two buttons in the HUD. |
| Return | "Back to galaxy" (or the region name) while focused; "Back to the start" at Contact. |
| Quick view | First focusable element on the page (doubles as the skip link), and always in the HUD. |
| Settings | Sound, quality (Auto / High / Medium / Low), motion (System / Reduced). |

### G.7 Keyboard, touch and mouse equivalents

| Action | Mouse | Touch | Keyboard |
|---|---|---|---|
| Travel | Wheel, trackpad, scrollbar | Native swipe scroll | Arrow keys, Page Up/Down, Space, Home/End (native) |
| Jump to scene | Route map link | Bottom scene bar (§L.5) | Tab to route map, Enter |
| Select an object | Click | Tap | Tab to its DOM button, Enter or Space |
| Leave focus | Click empty space, close button | Close button, scroll | Esc, close button |
| Look around | Pointer parallax; bounded drag in focus mode (±25° azimuth, springs back) | None (avoids gesture conflicts with scroll) | None needed (purely decorative) |
| Next / previous object in a region | Buttons in the panel | Buttons; optional horizontal swipe in focus mode | Buttons |

No single-character keyboard shortcuts, because they conflict with assistive technology unless they can be turned off (WCAG 2.1.4). [ASSUMPTION: published WCAG 2.2 criterion, not re-checked for this document]

---

## H. GitHub and LeetCode integration plan

### H.1 Options compared

| Option | GitHub | LeetCode |
|---|---|---|
| (a) Manual values in data files | Always works, but repo details go stale. | Always works; you update the number when you update the resume. |
| (b) Build-time fetch with static fallback | REST API at build time: 60 requests/hour unauthenticated per IP, 5,000/hour with a token [CONFIRMED GitHub docs]. A token stays in server-side build environment variables only. Cached and revalidated daily. Falls back to a committed snapshot. | **No official public API** [CONFIRMED: none mentioned in LeetCode's Terms]. The Terms forbid "crawling," "scraping," or "spidering" [CONFIRMED]. Unofficial GraphQL endpoints used by community tools are fragile and against the spirit of those terms. |
| (c) Client-side API calls | Each visitor's browser calls GitHub (60/hour per visitor IP), which adds latency, a loading state, layout shift, a privacy leak of the visitor's IP to a third party, and failure states. | Not viable: no API, likely CORS-blocked, against the terms. |

### H.2 Recommendation

| Source | Default | Label |
|---|---|---|
| **GitHub** | **(b) build-time fetch + committed snapshot fallback.** Curated list of repos in the data file, not "pinned repos" (pinned repos need the GraphQL API; GitHub's GraphQL docs list only authenticated rate tiers, so in practice a token would be needed). | [ASSUMPTION] recommendation |
| **LeetCode** | **(a) manual only**, with an "as of" date shown next to the number. | [ASSUMPTION] recommendation, grounded in [CONFIRMED] terms |
| Project repo and demo links | **(a) manual**, per project in `projects[].links`. | [ASSUMPTION] |

### H.3 GitHub details [ASSUMPTION unless marked]

- **Config (data file):** `integrations.github = { username: "abhioppppp" [CONFIRMED], profileUrl [CONFIRMED], featuredRepos: [ "abhioppppp/<repo>" … ] (TBD), fields: ["description", "language", "topics", "updatedAt", "homepage", "stars"], showStars: false }`. Stars and follower counts are optional and off by default: small numbers do not help a student portfolio.
- **Fetch:** a server-only module calls `GET /repos/{owner}/{repo}` for each featured repo and `GET /users/{username}` once. With 3 to 8 repos that is under 10 requests per build, well inside 60/hour, but shared CI build machines share IPs, so an optional fine-grained read-only token in `GITHUB_TOKEN` (never `NEXT_PUBLIC_*`) avoids surprises.
- **Caching:** with hosting that supports revalidation, cache the result for a day (Next 16's opt-in Cache Components `"use cache"` with a cache life, to be checked against the 16.5 docs at implementation). With static export, refresh by a scheduled rebuild instead.
- **Fallback:** `scripts/snapshot-github.ts` writes `data/snapshots/github.json`, committed to the repo. If the build-time fetch fails or returns a rate-limit error, the build uses the snapshot and the UI shows "Repository details as of {date}". The build never fails because GitHub is down.
- **Validation:** responses are parsed into typed objects; unknown or missing fields fall back to the snapshot per field.
- **In 3D:** featured repos appear as small signal beacons on the Achievements observatory ring, and each project planet's plate links its repo. **In Quick View:** a plain list (name, description, language, link).

### H.4 LeetCode details

- **Config:** `integrations.leetcode = { username: "QhXydeIoVQ" [CONFIRMED], profileUrl: "https://leetcode.com/u/QhXydeIoVQ/" [CONFIRMED], solved: TBD, byDifficulty?: { easy: TBD, medium: TBD, hard: TBD }, contest?: { rating: TBD, attended: TBD }, badges?: [], asOf: TBD }`.
- **Display:** "Problems solved: {solved}, as of {asOf}" and a link to the profile. Difficulty breakdown, contest rating and badges render only when filled. "230+" stays out until you confirm the current figure (§C C-27).
- **No automated fetching**, by design. If LeetCode later publishes an official API, it can be added behind the same typed interface.

---

## I. Sound design plan (Proposal, [ASSUMPTION] unless marked)

### I.1 Rules

| Rule | Implementation |
|---|---|
| Never autoplays | No `AudioContext` exists before the visitor's first gesture. Browsers only allow audio to start after a user gesture; the design treats that as a feature, not a hurdle. |
| On by default (owner, 2026-12-10; was off) | `audio.defaultEnabled = true` in data. Sound starts on the first click, tap or key press, with a "Sound starts on your first click" hint beside the toggle until then. Pressing the toggle first turns it off without creating anything. |
| Always-visible control | A sound toggle stays in the HUD in every scene: a `<button aria-pressed>` labelled "Sound". Quick View has no audio, so it has no toggle. |
| Preference persisted | `useSettingsStore` persists `audioEnabled` and `volume` to localStorage. A visitor who turned sound off keeps it off. With sound on, every visit waits for the first click or key press (same hint). |
| Pauses when hidden | `visibilitychange` → `audioContext.suspend()` with a 300 ms fade first; resume on return if enabled. |
| Reduced motion | `prefers-reduced-motion` is about motion, not sound, but cinematic transition whooshes are motion-linked. Under reduced motion: no transition sounds; ambience and selection tones only. |
| Volume and fading | Master, ambience, UI and scene buses (`GainNode`s). All changes use `setTargetAtTime` ramps, never hard cuts. |

### I.2 Architecture

```
AudioContext (created on opt-in gesture)
 └─ master Gain ─► DynamicsCompressor ─► destination
     ├─ ambience Gain   ◄─ AudioBufferSourceNode (loop, gapless)
     ├─ ui Gain         ◄─ synthesised tones (OscillatorNode + envelope)
     └─ scene Gain      ◄─ per-scene buffers (violin phrase) ─► AnalyserNode ─► string visuals
```

- **Library: none.** The Web Audio API covers buses, fades, gapless loops and analysis. howler.js was last published in 2023 [CONFIRMED npm] and adds nothing needed here.
- **Lazy loading:** the audio module is a separate chunk loaded on opt-in. Ambience is fetched first; scene buffers are fetched when the camera is one region away.
- **Gapless loops:** decoded `AudioBuffer`s looped with `AudioBufferSourceNode.loop`, which avoids the encoder-padding gap that `<audio loop>` has with AAC/MP3.
- **UI tones are synthesised**, not downloaded: short sine and triangle tones with soft envelopes, tuned to the violin's open strings (G3, D4, A4, E5). Zero bytes, and they tie the interface to Scene 8.

### I.3 Formats and size budget

| Asset | Format | Budget |
|---|---|---|
| Ambient bed (60 to 75 s loop) | AAC in `.m4a` (plays everywhere); optional Opus `.webm` for smaller size on supporting browsers | ≤ 600 KB |
| Violin phrase (30 to 45 s) | Same | ≤ 400 KB |
| Pizzicato samples, 4 open strings (stretch) | Same | ≤ 80 KB total |
| UI sounds | Synthesised | 0 KB |
| **Total, fetched only after opt-in** | | **≤ 1.1 MB** |

### I.4 Cues

| Moment | Cue |
|---|---|
| Sound turned on | Ambience fades in over 2 s. |
| Select / focus | Soft tone (pitch by scene). |
| Release focus | Same tone, a fourth lower, quieter. |
| Arrive at station / planet (stretch) | Very low swell. Off under reduced motion. |
| Contact link activated | Short "transmit" glissando. |
| Scene 8 | Crossfade to the warm bed; optional violin phrase. |

### I.5 Licensing

Use only: your own recordings, sounds you synthesise, or assets with a licence that allows use on a public website (for example CC0). Every file gets an entry in `data/credits.ts` (title, author, source URL, licence) shown in the site's credits. Nothing is downloaded in this phase.

### I.6 Scene 8 violin concept

- **Best option:** record yourself. A 30 to 45 s solo phrase, close-miked, in a quiet room. It is authentic, it is the strongest possible proof of "10+ years", and it removes all licensing questions.
- **Behaviour:** when the visitor dwells in Scene 8 for 2 s with sound on, the ambience ducks and the phrase plays once. A "Play the phrase" button replays it; leaving the scene fades it out over 1 s.
- **Visual coupling:** an `AnalyserNode` splits energy into four bands near the open-string frequencies and drives each string's amplitude. With sound off, a precomputed amplitude envelope stored in data (`audio.scenes.beyond.envelope`) drives the same uniforms, so the scene is complete without audio.
- **Accessible description:** the DOM section says what the music is ("A short solo violin phrase, recorded by Abhinav"). No visual depends on hearing it.

---

## J. Loading experience design (Proposal, [ASSUMPTION] unless marked)

### J.1 Principle: content first, universe second

There is **no full-screen loading gate**. The server-rendered HTML shows the name, subtitle, Quick View link and all section content immediately. The 3D universe arrives on top of it when ready. A visitor who just wants facts never waits for WebGL.

### J.2 Sequence

| Stage | What happens | Measurable? | What the visitor sees |
|---|---|---|---|
| 0. HTML, CSS, fonts | Server-rendered page; self-hosted subset fonts; a small static poster of the Arrival scene (AVIF, ≤ 60 KB) behind the title. | Yes (browser). | Title, subtitle, Quick view, "Enter the universe" (disabled state reads "Preparing the universe"). |
| 1. Engine chunk | `experience` chunk downloads (three, R3F, scene code). | No reliable byte progress for dynamic imports. | Indeterminate indicator: "Loading the engine". |
| 2. Generation | Starfield and galaxy arrays generated from seeds (pure functions; moved to a Web Worker if they exceed about 8 ms on mid-range phones). | Yes, by step. | "Charting stars (2 of 4)". |
| 3. Shader compile | `compileAsync` for the Arrival region. | Yes, completion. | "Calibrating (3 of 4)". |
| 4. First frame | Canvas renders its first frame, then crossfades over the poster in 600 ms. | Yes. | The universe appears; intro push-in starts. |

- **Honest progress:** discrete steps where only steps are known; percentages only for file downloads (audio, optional models) through drei `useProgress` [CONFIRMED: `useProgress` tracks three's DefaultLoadingManager, per skill]. No fake percentage counters and no minimum display time.
- **Progressive streaming:** later regions load as the camera approaches (§F.5). Their loading never blocks scrolling: if a region is not ready, the camera flies through starfield while its panel (DOM) is already readable, and the region fades in when ready.

### J.3 Targets for Scene 1

| Metric | Desktop (cable) | Mid-range mobile (throttled 4G) |
|---|---|---|
| Content visible (LCP, text or poster) | ≤ 1.5 s | ≤ 2.5 s |
| DOM interactive (Quick View and nav usable) | ≤ 1.5 s | ≤ 3.0 s |
| First 3D frame | ≤ 2.5 s | ≤ 4.5 s |

### J.4 The "Enter" gesture

"Enter the universe" is a `<button>`. Activating it: (1) scrolls to the next section, so the camera flight is the ordinary scroll-driven flight; (2) if the sound preference is on, creates or resumes the `AudioContext` inside the same click handler, which is a legitimate user gesture for autoplay policies. Scrolling instead of clicking works just as well; the button is an invitation, not a gate.

### J.5 Failure and constrained conditions

| Condition | Detection | Behaviour |
|---|---|---|
| WebGL2 unavailable | Test context creation before loading the engine chunk, with `failIfMajorPerformanceCaveat: true` so software rendering counts as unavailable. | Engine chunk never loads. The page stays a designed static experience: poster per scene, all content, navigation. A short notice links to Quick View. |
| Context lost | `webglcontextlost` event. | Pause, show poster, offer "Restore 3D". After two losses, stay static for the session (§F.5). |
| Engine chunk fails to load | Error boundary around the dynamic import. | Static experience + "Retry" button. |
| Region or audio asset fails | Per-region error boundary; audio fetch errors. | That region shows its poster; audio toggle explains "Sound could not load" and turns off. |
| Slow network or Save-Data | `navigator.connection.saveData`, `effectiveType` of `2g` / `slow-2g` (Chromium only) | Engine not auto-loaded. Button: "Load the 3D universe (about {n} MB)". |
| Engine not ready after 12 s | Timer. | Keep the static experience; offer retry. No spinner forever. |
| Low-power device | Tier detection (§L.3). | Low tier settings, or the static experience if even the low tier cannot hold 30 fps. |
| Offline (repeat visit) | `navigator.onLine` + fetch failures. | Whatever is cached works; failed parts fall back as above. No service worker in the MVP. |

---

## K. Visual design system (Proposal, [ASSUMPTION] unless marked)

### K.1 Direction

**"Spectral survey".** Colour comes from real stellar colour temperatures: hot blue-white stars through to cool amber ones. Accents are never decorative; each colour has a job. The darkness is a deep blue-black space field, not a neutral grey-black. The one bold typographic moment is the name.

Review against generic defaults (per `frontend-design`): a dark background with one bright accent is a common generated look. What makes this different: the background is a field with depth, not a flat dark page; accents form a temperature family with meanings; panels are annotation plates with leader lines, not cards; there are no gradient washes, no glass blur, no monospace labels. The first draft used a cyan accent and frosted panels; both were replaced for being generic.

### K.2 Palette

| Token | Hex | Role |
|---|---|---|
| `void` | `#04060C` | The space field; panel scrims at 82 % opacity. |
| `starlight` | `#EEF1F8` | Primary text and the brightest stars. |
| `dust` | `#9099AD` | Secondary text. About 7:1 contrast on `void` (computed). |
| `corona` | `#FFD2A1` | Primary accent (K-class star): interactive elements, focus rings, selection. |
| `blue-giant` | `#AABFFF` | Secondary accent (B-class star): information structure: orbits, leader lines, route map. |
| `flare` | `#FF9A7A` | Errors and warnings only. |
| Beyond Technology only: `rosin` | `#E8B65C` | Warm highlight in Scene 8. |
| `pernambuco` | `#8E3B2F` | Deep warm base in Scene 8 (the wood of a violin bow). |
| `spruce` | `#F3E2C2` | Light warm tone in Scene 8 (the wood of a violin top). |

**Stellar colour scale** for stars, planets and scene key lights (approximate blackbody colours): O `#9BB0FF`, B `#AABFFF`, A `#CAD7FF`, F `#F8F7FF`, G `#FFF4EA`, K `#FFD2A1`, M `#FFCC6F`. Each scene's key light takes one class (Arrival F, Education A, Experience B, Projects mixed, Skills A, Achievements G, Beyond K, Contact F).

**Contrast rule:** text never sits directly on the 3D scene. It sits on a plate scrim (`void` at 82 %) or over a region of the composition kept dark by keyframe design. Every text and background pair is checked for WCAG AA (4.5:1 body, 3:1 large text and UI) against the brightest possible background behind it (§M.4). [ASSUMPTION: published WCAG AA thresholds, not re-checked for this document]

### K.3 Typography

| Role | Choice |
|---|---|
| Family | **Geologica** (variable; Google Fonts, SIL Open Font License) for everything. One family, many voices through its weight and sharpness axes. Licence and axes to be verified at Phase 1. Alternative if you dislike it: **Schibsted Grotesk**. |
| Display (the name) | "ABHINAV ANAND" in capitals as your brief specifies: light weight, wide tracking (+0.08 em), very large (clamp 3.5 rem to 9 rem). The only all-caps text on the site. |
| Headings | Sentence case, medium weight. |
| Body | Regular weight, 1.0625 rem (17 px) base, line-height 1.6, measure ≤ 68 characters. |
| Numbers | Tabular figures (`font-variant-numeric: tabular-nums`) for dates and figures. No monospace face. |
| Scale | Major third (1.25): 0.8, 1, 1.25, 1.563, 1.953, 2.441, 3.052 rem; display sizes fluid. |
| Loading | `next/font` self-hosted, Latin subset, `display: swap`, size-adjusted fallback to avoid layout shift. |

### K.4 Layout and alignment

- Text is **left-aligned**. Plates sit on the side opposite the scene's hero object; keyframes place the hero accordingly.
- Spacing scale on a 4 px base: 4, 8, 12, 16, 24, 32, 48, 64, 96.
- Breakpoints from 360 px up: `sm` 360, `md` 768, `lg` 1024, `xl` 1440. The 3D composition adapts to aspect ratio separately (§L.4).

```
 Desktop, Project Galaxy focus state

 ┌───────────────────────────────────────────────────────────────┐
 │ Quick view                                     Sound  Quality │
 │ ●                                                             │
 │ │   Megabot                         ┌                      ┐  │
 │ ●   Dec 2026, in progress  ─────────────────    ( planet )    │
 │ │   Routes uploaded documents…                               │
 │ ●   React · FastAPI · SQLite        └                      ┘  │
 │ │   [Repository] [Back to galaxy]                             │
 │ ●                                                             │
 └───────────────────────────────────────────────────────────────┘
   route map    annotation plate   leader line   focus brackets
```

(The tech list in the plate is rendered as a list, not a dot-joined string; the sketch is compressed.)

### K.5 Lighting, planets, particles

| Topic | Language |
|---|---|
| Lighting style | One key light per region from a visible or implied star; strong terminator; deep, unfilled shadows on the night side; rim light from the atmosphere. |
| Planet design | Matte surfaces in low-saturation tones; colour carried mainly by the atmosphere rim; **one** signature emissive feature per planet (Megabot's routing core, the Cinema planet's projector beam). No rainbow textures. |
| Particles | Small, round, soft-edged, size-attenuated, spectral colours, density gradients rather than uniform spray. Twinkle amplitude ≤ 15 %. No confetti, no sparkle bursts. |

### K.6 HUD and information panels

| Element | Design |
|---|---|
| Annotation plate | Solid `void` scrim at 82 %, square corners, a 1 px `blue-giant` edge only on the side facing its object, joined to the object by a leader line drawn in SVG whose endpoint is updated from the object's projected screen position every frame (via a ref, not React state). Content: title, date and status, 2 to 3 bullets, technology list, links. |
| Focus brackets | Four corner marks around the focused object's projected bounds, in `corona`. They mean "selected", so they only appear on selection. |
| Buttons | Text buttons with a `corona` underline on hover and focus; primary actions as full-width plate rows on mobile. Visible focus ring: 2 px `corona` outline, 2 px offset. |
| Route map | §G.6. |
| Labels in space | DOM labels projected beside hovered or focused objects only, never a cloud of labels. |

### K.7 Motion

| Token | Value | Use |
|---|---|---|
| `micro` | 150 ms, `power2.out` | Hover, press. |
| `ui` | 250 ms, `power2.out` | Plates, menus. |
| `focus` | 1.2 s, `power3.inOut` | Camera to focus pose. |
| `release` | 0.8 s, `power3.inOut` | Back to rail. |
| `intro` | about 6 s, `power2.inOut` | Opening push-in. |
| `region-fade` | 0.6 s | Region `uFade`. |

Transitions between scenes are camera flights and region fades only: no screen wipes, glitch effects or flashes.

### K.8 Loading screen

The loading screen is the Arrival poster with the title already readable, plus a one-line step indicator under the Enter button (§J.2). When the canvas is ready, the poster dissolves into the live starfield, which is composed to match it.

### K.9 Tokens shared by DOM and shaders

`config/tokens.ts` is the single source (colours, motion, spacing). A small build script (no dependency) generates `styles/tokens.css` with Tailwind v4 `@theme` variables, and shaders import the same constants as uniforms (converted to linear colour space once). A unit test fails if the two drift.

---

## L. Desktop, tablet and mobile strategy with quality tiers (Proposal, [ASSUMPTION] unless marked)

### L.1 Principle

Mobile is a different composition, not a smaller one: portrait keyframes, one hero at a time, bottom-sheet plates, native touch scroll, and a lighter universe. The content is identical everywhere.

### L.2 Quality tiers

| Setting | High | Medium | Low | Static |
|---|---|---|---|---|
| Typical device | Desktop with dedicated GPU, Apple Silicon laptops | Laptops with integrated GPUs, tablets | Mid-range phones | No WebGL2, software rendering, repeated context loss, or below 30 fps on Low |
| DPR range | `[1, 2]` | `[1, 1.5]` | `[1, 1.25]` | n/a |
| Starfield points | 60k | 30k | 12k | Poster |
| Project galaxy points | 200k | 100k | 40k | Poster |
| Nebula | Live FBM shader, 4 octaves | Baked once, 1024² | Baked once, 512² | Poster |
| Planet LOD bias | Full | One step coarser | Two steps coarser | n/a |
| Satellites and instanced modules | 100 % | 75 % | 50 % | n/a |
| Post-processing (polish phase) | Bloom + Vignette | None | None | n/a |
| Canvas antialias | On (or composer MSAA) | On | Off (relies on DPR) | n/a |
| Pointer parallax | On (fine pointer) | On (fine pointer) | Off | n/a |
| Mounted regions | Current ± 1 | Current ± 1 | Current + next | n/a |
| Idle render sleep | After 4 s still | After 3 s still | After 2 s still | n/a |

Counts are starting points to calibrate in the Phase 2 spike on real devices, not commitments.

### L.3 Tier detection and adaptation

1. **Initial guess (before the engine loads):** `pointer: coarse`, viewport short side, `navigator.hardwareConcurrency`, `navigator.deviceMemory` (Chromium only), Save-Data, and the WebGL renderer string as a weak hint. No GPU benchmark fetch (§D.1).
2. **Runtime measurement:** drei `PerformanceMonitor` [CONFIRMED component]. `onDecline`: first lower the DPR (through the Canvas `dpr` prop, as the skill advises, not `setDpr` inside the canvas), then step down a tier. `onIncline`: raise DPR only; never raise counts mid-session (that would regenerate geometry and cause a hitch). `flipflops: 3` → `onFallback` locks the lower setting.
3. **Manual override:** Settings → Quality: Auto (default), High, Medium, Low, plus "Static (no 3D)". Persisted. Auto never overrides a manual choice.
4. **Floor:** if Low cannot hold 30 fps for 5 s after warm-up, switch to Static and say so: "3D paused to keep things smooth. Turn it back on in Settings."

### L.4 Responsive camera framing

- Each scene has `landscape` and `portrait` keyframes in data, chosen by aspect ratio (portrait when width ÷ height < 0.8), with interpolation for in-between aspects so rotating a tablet does not snap.
- Horizontal FOV is preserved: vertical FOV = 2 · atan(tan(hFOV ÷ 2) ÷ aspect), clamped to 35° to 75°.
- In portrait, hero objects sit in the upper 55 % of the screen and plates are bottom sheets covering at most 45 %.

### L.5 Touch navigation

| Topic | Decision |
|---|---|
| Scroll | Native. **Lenis is not used on touch devices** (it only runs for `pointer: fine`). Its own default leaves touch native too (`syncTouch: false`) [CONFIRMED]. |
| Gesture conflicts | Canvas wrapper has `touch-action: pan-y`: vertical swipes always scroll. No drag-to-orbit on touch. Pinch stays browser zoom (never disabled). |
| Tap to focus | Tap (under 10 px travel, under 300 ms) on an object, or its button in the panel. |
| Section navigation | A bottom scene bar: current scene name, previous / next buttons, and a "Scenes" button opening the route map as a sheet. Quick view stays at the top. |
| Targets | All touch targets ≥ 44 × 44 px. |

### L.6 Tablet

Landscape tablets use the desktop layout with Medium tier and touch rules. Portrait tablets (≥ 768 px wide) use portrait keyframes but keep side plates instead of bottom sheets.

### L.7 Battery and thermal

- **Idle render sleep:** when the camera has converged, nothing is animating and there is no input, the render gate stops drawing (after the delays in L.2). Any input or scroll wakes it. This is the largest battery saver.
- Rendering stops when the tab is hidden (rAF stops on its own), when the canvas is offscreen, and on Quick View.
- On Low, continuous ambient animation (twinkle, orbits) runs at half rate.
- A sustained frame-rate decline after several minutes is treated as thermal throttling: step down one tier.

### L.8 What differs per scene on mobile

| Scene | Mobile differences |
|---|---|
| 1 Arrival | Rings face-on, title below the Core, no parallax, fewer stars. |
| 2 Origin | Markers become chips in the panel. |
| 3 Education | Bodies stacked vertically, one focus at a time. |
| 4 Experience | One station per screen; Sciera at 50 % module count. |
| 5 Projects | 40k galaxy points; next/previous planet buttons; plate as bottom sheet. |
| 6 Skills | One category at a time; swipe or buttons between categories. |
| 7 Achievements | Ring becomes a vertical arc of plates. |
| 8 Beyond | Strings as simple ribbons, no nebula volume, piano arc reduced to 44 visible keys. |
| 9 Contact | Dishes stacked; full-width link buttons. |

---

## M. Production readiness (Proposal, [ASSUMPTION] unless marked)

### M.1 Quick View (also the SEO, no-WebGL and low-power path)

- Route `/quick`: a plain, fast, fully accessible document rendered from the same data files. Sections: summary, experience, projects, skills, education, achievements and leadership, interests, contact, resume download.
- No three.js, GSAP or Lenis on this route. Target: under 50 KB of JavaScript.
- "Download resume" serves a PDF from `public/resume/` (which file, and whether it includes your phone number: decision T-05).
- Reachable as the first focusable element of `/`, from the HUD at all times, and from every fallback message.
- Printable: a print stylesheet so a recruiter can print it as a one-pager.

### M.2 SEO and metadata

| Item | Plan |
|---|---|
| Content | All text is in server-rendered HTML on `/` and `/quick`, independent of WebGL. |
| Metadata | From `data/seo.ts` through Next's Metadata API: title, description, canonical, Open Graph, Twitter card. |
| Titles | `/`: "Abhinav Anand: Software Engineering and AI". `/quick`: "Abhinav Anand: Quick view". |
| Canonical | `/quick` declares `/` canonical, since both carry the same content. Domain `TBD`. |
| Structured data | JSON-LD `ProfilePage` with a `Person` (name, url, `sameAs`: GitHub, LinkedIn, LeetCode; `alumniOf`: NIT Trichy, IIT Madras; `knowsAbout`: from `skills`). |
| Sitemap, robots | `app/sitemap.ts` (`/`, `/quick`), `app/robots.ts` (allow all, link sitemap). |

### M.3 Open Graph and Twitter previews

A static 1200 × 630 image captured from the real Arrival scene (a Playwright screenshot script, run manually when the scene changes), with the name and subtitle typeset in Geologica. Stored as `app/opengraph-image.png` and `app/twitter-image.png` (Next file conventions) with alt text from data. Static, so previews never depend on runtime rendering.

### M.4 Accessibility

| Area | Plan |
|---|---|
| Structure | Landmarks: `header`, `nav` (route map), `main`, `footer`. One `h1` (your name). One `h2` per scene section; `h3` per item. |
| Skip links | First focusable: "Quick view". Second: "Skip to content". |
| Canvas | `aria-hidden="true"`, no focusable content inside. |
| DOM equivalents | Every 3D interaction has a button or link in the section (§F.4). |
| Focus management | Nav jumps move focus to the section heading. Focusing an object moves focus to its plate's heading; Esc or "Back" returns focus to the button that opened it. |
| Announcements | One `aria-live="polite"` region announces explicit changes only ("Showing Megabot", "Sound on"), never passive scroll. |
| Screen reader view of the art | Each scene has an optional "Describe this scene" disclosure with a two-sentence description of the visual, for visitors who want to know what is on screen. |
| Contrast | AA for all text, verified against the brightest frame behind it (automated with axe on screenshots plus manual checks on the brightest keyframes). |
| Zoom and text size | Works at 200 % zoom and with larger default font sizes; no fixed-height text containers. |
| Motion and audio | §M.5 and §I. |
| Forms | None. Contact is links. |

### M.5 Reduced motion: the alternate experience

Triggered by `prefers-reduced-motion: reduce` or by the Motion setting. Implemented with `gsap.matchMedia()` [CONFIRMED approach in CLAUDE.md and `gsap-core`].

| Normal | Reduced |
|---|---|
| Intro push-in | None; the Arrival still is shown. |
| Scrubbed camera flights | Each scene has a still composition. When the active section changes, the canvas crossfades (300 ms opacity) to the next still. |
| Focus moves | Instant cut to the focus pose with a 200 ms fade. |
| Parallax, twinkle, orbits, string vibration | Off. |
| Lenis | Off (Lenis also disables smoothing by default under reduce [CONFIRMED]). |
| Smooth `scrollTo` | Instant jumps. |
| Render loop | Renders only on change (render gate idle). |
| Transition sounds | Off (§I.1). |

### M.6 Error handling

| Failure | Handling |
|---|---|
| WebGL unavailable, context lost, engine chunk failure, asset failure, slow network | §J.5 |
| Rendering exception in a region | Per-region error boundary: the region is replaced by its poster; the journey continues. |
| Rendering exception in the canvas root | Canvas error boundary: static experience, "Retry 3D" button. |
| Route-level error | `app/error.tsx` and `app/global-error.tsx` with plain recovery text and a link to Quick View. |
| GitHub data failure at build | Snapshot fallback (§H.3). |
| Offline | §J.5. |
| Logging | Console only in the MVP. No error-reporting service without your approval. |

### M.7 Analytics (future, not implemented)

If wanted later: a cookieless, privacy-respecting tool (for example a self-hosted Umami or Plausible instance, or the host's built-in cookieless analytics), behind `features.analytics = false` in `config/features.ts`, loaded only when enabled, with consent UI only if a tool sets cookies. Useful events: Quick View opened, resume downloaded, contact link used, scene reached. Nothing is added now.

### M.8 Deployment

| Topic | Recommendation |
|---|---|
| Host | **Vercel** (default): native Next.js support, build-time and revalidated data, global CDN, Brotli. Alternatives: Netlify, Cloudflare Pages (static export, scheduled rebuilds for GitHub data). Decision T-06. |
| Caching | Hashed `/_next/static/*` is immutable by default. Files in `public/` get content hashes in their names and `Cache-Control: public, max-age=31536000, immutable` via `next.config` headers. HTML: short cache with revalidation. |
| Compression | Brotli or gzip for text from the host. Already-compressed formats (AVIF, M4A, KTX2) are not recompressed. |
| Security headers | `Content-Security-Policy` (tight `script-src`; Next's inline scripts need a nonce through `proxy.ts` or a hash approach, to be designed in Phase 10), `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` denying camera, microphone and geolocation, `X-Content-Type-Options: nosniff`. |
| Secrets | `GITHUB_TOKEN` (optional) as a server-only build environment variable. Nothing secret in client code. |
| Domain | `TBD`. |

---

## N. Performance targets and verification (Proposal, [ASSUMPTION] unless marked)

### N.1 Targets

**Loading and Core Web Vitals** (field values at the 75th percentile once live; lab values under the listed throttling before launch)

| Metric | Desktop | Tablet | Mid-range mobile | Why |
|---|---|---|---|---|
| LCP | ≤ 1.5 s | ≤ 2.0 s | ≤ 2.5 s | 2.5 s is Google's "good" threshold [ASSUMPTION: published web.dev threshold, not re-checked]; the LCP element is server-rendered text or a small poster, so it is achievable. |
| First 3D frame | ≤ 2.5 s | ≤ 3.5 s | ≤ 4.5 s | Engine loads after content; the visitor is already reading. |
| CLS | ≤ 0.05 | ≤ 0.05 | ≤ 0.05 | "Good" is ≤ 0.1 [ASSUMPTION: published threshold, not re-checked]; fixed canvas and size-adjusted fonts make ≤ 0.05 realistic. |
| INP | ≤ 150 ms | ≤ 200 ms | ≤ 200 ms | "Good" is ≤ 200 ms [ASSUMPTION: published threshold, not re-checked]; no heavy work in input handlers. |
| Initial transfer before the engine (HTML, CSS, fonts, poster, DOM JS) | ≤ 250 KB | ≤ 250 KB | ≤ 250 KB | Content-first page. |
| Total transfer for Scene 1 including the engine | ≤ 900 KB | ≤ 800 KB | ≤ 700 KB | Procedural scene; almost no binary assets. |

**JavaScript** (compressed)

| Chunk | Budget |
|---|---|
| Route `/` initial JS (framework + DOM islands + GSAP + ScrollTrigger + Lenis) | ≤ 185 KB (raised from 170 on 2026-12-09: the framework alone is about 172 KB) |
| `experience` chunk (three + R3F + used drei + Arrival region) | ≤ 300 KB |
| Each later region chunk | ≤ 40 KB |
| `postfx` chunk (polish) | ≤ 60 KB |
| `/quick` total JS | ≤ 50 KB |

**Frame rate and GPU**

| Metric | High | Medium | Low (mid-range phone) |
|---|---|---|---|
| Target fps | 60 | 60 | 60 where possible |
| Floor (sustained) | 50 | 40 | 30 [CONFIRMED CLAUDE.md minimum] |
| Draw calls per frame | ≤ 100 [CONFIRMED CLAUDE.md] | ≤ 80 | ≤ 50 |
| Triangles per frame | ≤ 500k | ≤ 300k | ≤ 150k |
| Points per frame | ≤ 260k | ≤ 130k | ≤ 52k |
| Texture memory (estimate) | ≤ 96 MB | ≤ 64 MB | ≤ 32 MB |
| Shader complexity | FBM ≤ 4 octaves in full-screen-ish passes | ≤ 2 live octaves | No live FBM (baked) |
| DPR cap | 2 | 1.5 | 1.25 |

**CPU and memory**

| Metric | Desktop | Mobile |
|---|---|---|
| Main-thread time per frame (scripting) | ≤ 4 ms | ≤ 8 ms |
| Long tasks after first 3D frame | None > 50 ms, except region warm-up, which is ≤ 100 ms | Same |
| JS heap | ≤ 150 MB | ≤ 100 MB |
| Per-frame allocations | Zero in steady state (no `new` in `useFrame`) | Same |

**Adaptive degradation rules:** §L.3.

### N.2 How each target is measured

| Target | Tool and method |
|---|---|
| LCP, CLS, INP (lab) | Lighthouse (desktop and mobile presets) via `@lhci/cli` in CI, budgets fail the build. WebPageTest on a real mid-range Android profile over 4G before each release. |
| LCP, CLS, INP (field, optional) | `web-vitals`-style reporting only if analytics is approved (§M.7). |
| Transfer and chunk sizes | Next.js build output plus a bundle analyser report per phase; a CI script compares chunk sizes with the budgets above. |
| First 3D frame | A `performance.mark` when the first frame renders; read in Playwright runs and in DevTools. |
| fps, frame time | Development overlay (r3f-perf or drei `StatsGl`); DevTools Performance panel (frames track, GPU track); scripted 60 s flights through every scene with Playwright on a fixed desktop and on real phones, logging frame times. |
| Draw calls, triangles, points, textures, programs | `renderer.info` sampled after render [CONFIRMED API per `threejs-performance`], logged per scene in development; Spector.js capture for one frame per scene to inspect calls and shader cost. |
| GPU memory | Texture byte estimates computed from sizes and formats; Chrome's task manager GPU memory column; check that counts drop after a region unmounts. |
| CPU, heap, leaks | DevTools Performance (scripting per frame, long tasks) and Memory panel (heap snapshots before and after a full journey there and back: no growth beyond 10 %). |
| Accessibility | axe via Playwright on `/` and `/quick` in normal, reduced-motion and no-WebGL modes; manual keyboard-only run; NVDA (Windows) and VoiceOver (iOS) checks each phase. |

### N.3 Real-device test matrix

| Class | Device examples (whatever you or friends own) | Browsers |
|---|---|---|
| Desktop, dedicated GPU | Windows desktop | Chrome, Firefox, Edge |
| Laptop, integrated GPU | Any Intel/AMD laptop | Chrome, Firefox |
| Mac | Apple Silicon MacBook (if available) | Safari, Chrome |
| Tablet | iPad, Android tablet | Safari, Chrome |
| Mid-range Android phone | A recent mid-range phone | Chrome |
| iPhone | A model from the last ~4 years | Safari |
| Low-end check | An older phone, or Chrome CPU throttling 6× with a low DPR | Chrome |

### N.4 Optimisation techniques applied

Draw-call reduction (merged station geometry, instanced satellites and modules, merged line segments); instancing; texture compression (KTX2 for any optional textures via gltf-transform, §P); lazy loading and streaming of regions; LOD with drei `Detailed`; frustum culling left on (with correct bounding spheres; only shader-displaced meshes opt out individually) [CONFIRMED technique]; shader cost limited by tier and baked where possible; post-processing on High only with one merged pass; GPU memory freed by disposal on region unmount; `compileAsync` warm-up; no per-frame allocations; raycasting limited to proxy layers.

### N.5 CI checks (Phase 10, proposed)

On every pull request: typecheck, lint, unit tests, data validation (all content conforms to the schema; no `TBD` in fields marked required for launch), build, bundle budget check, Playwright smoke tests (normal, reduced motion, no WebGL), axe, Lighthouse CI budgets.

---

## O. Folder structure and data schema (Proposal, [ASSUMPTION])

### O.1 Tree

```
3dportfolio/
├── app/                              Routes (server components by default)
│   ├── layout.tsx                    Fonts, metadata, landmarks, skip links, providers
│   ├── page.tsx                      Universe route: all scene sections as semantic HTML
│   ├── quick/page.tsx                Quick View: plain document, zero 3D code
│   ├── error.tsx, global-error.tsx, not-found.tsx
│   ├── sitemap.ts, robots.ts
│   ├── opengraph-image.png, twitter-image.png
│   └── globals.css                   Tailwind entry; imports styles/tokens.css
├── components/
│   ├── sections/                     One server component per scene's DOM content
│   ├── ui/                           Client DOM UI: HUD, route map, scene bar, plates,
│   │                                 settings, sound toggle, loader indicator, leader lines
│   ├── quick-view/                   Quick View building blocks (server components)
│   └── canvas/                       Everything inside <Canvas> ("use client")
│       ├── CanvasHost.tsx            Eligibility checks + next/dynamic(ssr:false) + poster
│       ├── Experience.tsx            <Canvas> root, PerformanceMonitor, error boundary
│       ├── engine/                   Render gate, ticker bridge (advance), context-loss,
│       │                             compile warm-up, disposal helpers
│       ├── camera/                   CameraRig, path building, focus framing
│       ├── environment/              Starfield, Nebula, DistantGalaxies, region lighting
│       ├── regions/                  One lazy component per scene region
│       │                             (Arrival, Origin, Education, Experience, Projects,
│       │                             Skills, Achievements, Beyond, Contact)
│       ├── objects/                  Reusable 3D objects: Planet, Atmosphere, Ring,
│       │                             SatelliteSwarm, Station, Constellation, StringField,
│       │                             PickProxy
│       └── effects/                  PostFX (polish phase)
├── shaders/                          GLSL as TS template strings + typed uniform interfaces
│   ├── chunks/                       Shared noise, fresnel, palette functions
│   └── *.ts                          planet, atmosphere, stars, galaxy, nebula, strings…
├── lib/
│   ├── animation/                    cameraRig object, master timeline, ScrollTrigger setup,
│   │                                 matchMedia (motion, breakpoints), Lenis bridge
│   ├── procedural/                   Pure seeded generators → typed arrays (tested)
│   ├── audio/                        Audio engine, buses, synthesised tones, analyser
│   ├── integrations/
│   │   ├── github/                   Server-only fetch, parsing, snapshot fallback
│   │   └── leetcode/                 Typed reader for manual values
│   ├── quality/                      Capability detection, tier resolution, budgets
│   ├── a11y/                         Focus management, live-region announcer
│   ├── content/                      Derived data (skill links from projects, ordering)
│   └── utils/                        Math helpers (damp for vectors), seeded RNG
├── stores/                           zustand: journey, settings (persisted), env, load
├── data/                             ALL content and copy, typed (see O.3)
│   └── snapshots/github.json         Committed fallback for GitHub data
├── types/                            Content schema types, shared 3D types
├── config/
│   ├── tokens.ts                     Design tokens (single source for CSS and shaders)
│   ├── quality.ts                    Tier settings table (§L.2)
│   ├── budgets.ts                    Performance budgets used by CI scripts
│   └── features.ts                   Feature flags (analytics off, postfx on, audio on)
├── styles/tokens.css                 Generated from config/tokens.ts (do not edit)
├── public/
│   ├── posters/                      Per-scene static posters (AVIF)
│   ├── audio/                        Optional audio (after opt-in only)
│   ├── models/, textures/            Optimised assets only, if any (stretch)
│   └── resume/                       Downloadable resume PDF(s)
├── scripts/                          snapshot-github, generate-tokens, check-budgets,
│                                     capture-og-image
├── tests/
│   ├── unit/                         Vitest: generators, data validation, camera maths
│   └── e2e/                          Playwright: journeys, keyboard, reduced motion,
│                                     no-WebGL, axe, screenshots
└── docs/BLUEPRINT.md
```

### O.2 Directory responsibilities

| Directory | Responsibility | Must not |
|---|---|---|
| `app/` | Routes, metadata, server rendering of content. | Import three.js. |
| `components/sections/` | Semantic content per scene, from data. | Contain 3D or client-only code. |
| `components/ui/` | Interactive DOM (client islands). | Read scroll or pointer through React state per frame. |
| `components/canvas/` | All R3F code. | Be imported by server components except through `CanvasHost`. |
| `components/canvas/engine/` | Loop bridge, render gate, context loss, warm-up, disposal. | Know about specific scenes. |
| `components/canvas/regions/` | Compose objects for one scene from data. | Hard-code content. |
| `components/canvas/objects/` | One component per object or effect, typed props, no globals. | Fetch data. |
| `shaders/` | Shader source and uniform types. | Hold colours that belong in tokens. |
| `lib/procedural/` | Pure functions (seed, params) → typed arrays. | Touch React or three objects. |
| `lib/animation/` | GSAP timelines, ScrollTrigger and Lenis wiring, the `cameraRig` object. | Render anything. |
| `lib/integrations/` | Build-time data fetching with fallbacks. | Run in the browser or expose tokens. |
| `data/` | Every piece of content, URL, handle, stat, scene copy, SEO text and audio setting. | Contain logic. |
| `config/` | Tokens, tiers, budgets, flags. | Contain content. |

### O.3 Data files and schema (names and fields only)

| File | Exports and fields |
|---|---|
| `data/profile.ts` | `profile { name, displayName, tagline, bio, currentFocus, location (TBD), email, availability (TBD) }` |
| `data/links.ts` | `links { github, linkedin, leetcode, email (mailto), quickView, resume }`. Each: `{ label, href, ariaLabel }` |
| `data/education.ts` | `education[] { id, institution, shortName, programme, start, end, status, grade?, gradeAsOf?, notes[], milestones[] { id, label, status }, visual, sources[] }` |
| `data/certifications.ts` | `certifications[] { id, title, issuer, platform, score, distinction?, sources[] }` |
| `data/experience.ts` | `experience[] { id, org, role, start, end, status, bullets[], tech[], relatedIds[], visual { archetype, seed, params }, sources[] }` |
| `data/projects.ts` | `projects[] { id, title, subtitle?, date, status, role, summary, bullets[], tech[], links { repo?, demo?, caseStudy? }, featured, order, relatedIds[], visual { archetype, palette, seed, params }, sources[] }` |
| `data/skills.ts` | `skillCategories[] { id, label, order }`, `skills[] { id, label, categoryId, aliases[] }` (usage and links are derived, never typed in) |
| `data/achievements.ts` | `achievements[] { id, title, detail, date?, kind, sources[] }` |
| `data/leadership.ts` | `leadership[] { id, role, organisation, start, end, status, summary, sources[] }` |
| `data/interests.ts` | `interests[] { id, label, description, verified, visual, sources[] }` |
| `data/integrations.ts` | `github { username, profileUrl, featuredRepos[], fields[], showStars }`, `leetcode { username, profileUrl, solved, byDifficulty?, contest?, badges?, asOf }` |
| `data/scenes.ts` | `scenes[] { id, order, navLabel, heading, copy {}, scrollLength, mvp, camera { landscape, portrait, focusPoses? }, keyLightClass, regionBudget, reducedMotionStill, audioCueIds[], describeText }` |
| `data/seo.ts` | `seo { siteUrl (TBD), title, description, ogImageAlt, jsonLd { sameAs[], alumniOf[] } }` |
| `data/audio.ts` | `audio { defaultEnabled: false, masterVolume, buses {}, tracks[] { id, src[], loop, budgetKb }, cues {}, scenes { beyond { phraseTrackId, envelope[] } } }` |
| `data/resume.ts` | `resume { downloads[] { label, href, variant, updatedAt } }` |
| `data/credits.ts` | `credits[] { asset, author, sourceUrl, licence }` |

Shape example (illustrative only):

```ts
type SourceTag = "1P" | "2P" | "TnP" | "user";
type Status = "complete" | "in-progress";

interface Project {
  id: string;
  title: string;
  date: string;          // "2026-12"
  status: Status;
  role: string;
  summary: string;
  bullets: string[];
  tech: string[];        // skill ids
  links: { repo?: string; demo?: string; caseStudy?: string };
  featured: boolean;
  order: number;
  relatedIds: string[];
  visual: { archetype: PlanetArchetype; palette: [string, string, string]; seed: number; params: Record<string, number> };
  sources: SourceTag[];
}
```

A build-time validation (a unit test over all data files) checks types, unique ids, that every `tech` id exists in `skills`, and that no required field is `TBD` at launch.

---

## P. Asset strategy (Proposal, [ASSUMPTION]; nothing downloaded)

| Asset | Classification | Size | Licensing notes |
|---|---|---|---|
| Starfield, galaxies, nebulae | **Procedural** (generators + shaders) | 0 KB of files | None. |
| Planets, rings, moons | **Procedural + custom shader** | 0 KB | None. |
| Stations | **Procedural** (merged primitives). Stretch: one hero station **made in Blender**, exported to glTF, compressed with gltf-transform (meshopt or Draco, KTX2 textures) | 0 KB MVP; ≤ 300 KB per stretch model | Your own work. If Draco is used, self-host the decoder rather than drei's default gstatic URL [CONFIRMED default per skill]. |
| Skybox | **Procedural** in the MVP. Stretch: a KTX2 cube map from a **reputable free source** | 0 KB; stretch ≤ 1.5 MB | Only CC0 or equivalent; record in `credits.ts`. |
| Scene posters (fallback, OG) | **Captured** from the real scene | ≤ 60 KB each (AVIF) | Your own renders. |
| Fonts | **Reputable free source**: Geologica (Google Fonts, SIL OFL) via `next/font`, subset | ≤ 60 KB | OFL allows web embedding. Verify at Phase 1. |
| UI sounds | **Synthesised** in Web Audio | 0 KB | None. |
| Ambient bed | **Your own synth** or a **CC0** source | ≤ 600 KB | Record source and licence. |
| Violin phrase | **Your own recording** (recommended) | ≤ 400 KB | You own it. |
| Icons (sound, close, external link) | Hand-drawn inline SVG | < 2 KB each | None. |
| Resume PDF | **Your file** | ≤ 200 KB | Phone-number decision T-05. |

---

## Q. Phased roadmap (Proposal, [ASSUMPTION])

Every phase ends with: typecheck, lint, tests, a browser check of visual changes (CLAUDE.md), and a short note of what was measured against budgets.

### Phase 0: Decisions and content (now)

| | |
|---|---|
| Objective | Approve this blueprint, resolve §C and §T. |
| Expected result | Final content list; approved defaults. |
| Completion criteria | Every C-xx row has an answer; every T-xx decision is accepted or changed. |

### Phase 1: Scaffold and data layer

| | |
|---|---|
| Objective | A clean, typed project with all content in data files. |
| Components | Next 16 App Router, TS 6 strict, ESLint, Tailwind v4, tokens pipeline, `data/*` and `types/*`, validation test, Vitest, Playwright skeleton. |
| Technical requirements | Versions pinned per §D.6; read Next 16.2 to 16.5 release notes; verify Geologica licence and axes. |
| Dependencies | Phase 0. |
| Testing | Data validation test; typecheck; lint. |
| Completion criteria | `npm run build` passes; all confirmed content present in data with sources; no three.js installed yet. |

### Phase 2: 3D foundation spike

| | |
|---|---|
| Objective | Prove the core architecture on real devices before building scenes. |
| Components | `CanvasHost` (eligibility, poster, dynamic import), `Experience`, single-loop bridge (GSAP ticker → Lenis → ScrollTrigger → `advance`), render gate, `cameraRig` with 2 keyframes, starfield generator, tier detection skeleton, PerformanceMonitor, context-loss handling, `renderer.info` logging. |
| Technical requirements | Verify `advance()` time units in installed R3F; verify Lenis + ScrollTrigger sync; measure starting particle counts per tier. |
| Dependencies | Phase 1. |
| Testing | 60 s scripted flight; fps on desktop, laptop and one phone; no-WebGL emulation; context-loss simulation (`WEBGL_lose_context`). |
| Completion criteria | One rAF confirmed in the Performance panel; 60 fps desktop, ≥ 30 fps on a mid-range phone with the starfield; fallback poster works; loop-ownership decision (§D.2) confirmed or switched to the fallback. |

### Phase 3: Quick View, semantic DOM, accessibility and SEO baseline

| | |
|---|---|
| Objective | The site is complete and useful without 3D. |
| Components | `/quick`, all `components/sections/*`, route map nav, skip links, focus management, metadata, JSON-LD, sitemap, robots, reduced-motion plumbing (`gsap.matchMedia`), settings store. |
| Dependencies | Phase 1 (can run in parallel with Phase 2). |
| Testing | axe in all modes; keyboard-only run; NVDA pass; Lighthouse on `/quick`. |
| Completion criteria | A recruiter can read everything and download the resume with WebGL disabled; Lighthouse accessibility 100 and SEO 100 on `/quick`; zero axe violations. |

### Phase 4: MVP scenes

| | |
|---|---|
| Objective | The MVP universe: Arrival, Education, Experience, Project Galaxy, Skills (lite), Contact. |
| Components | Regions in that order (Arrival first, Project Galaxy second because it is the centrepiece and the riskiest); `PlanetMaterial`; `SatelliteSwarm`; `Station`; `Constellation`; focus controller; plates with leader lines; pick proxies. |
| Dependencies | Phases 2 and 3. |
| Testing | Per-region `renderer.info` against budgets; visual screenshots per keyframe; keyboard focus on every object button; generator unit tests. |
| Completion criteria | Full scroll journey with focus on every project; all MVP budgets met on the device matrix's desktop and phone. |

### Phase 5: GitHub and LeetCode

| | |
|---|---|
| Objective | Integrations per §H. |
| Components | `lib/integrations/github`, snapshot script, LeetCode data, beacons on project plates. |
| Dependencies | Phase 4 (for display), Phase 1 (data). |
| Testing | Build with network blocked uses the snapshot; rate-limit response handled. |
| Completion criteria | Build never fails on GitHub errors; "as of" dates shown. |

### Phase 6: Mobile and tablet pass

| | |
|---|---|
| Objective | Portrait keyframes, bottom sheets, scene bar, touch rules, tier tuning. |
| Dependencies | Phase 4. |
| Testing | Real phones and tablets; rotation; 360 px width; thermal run (10 minutes on a phone). |
| Completion criteria | ≥ 30 fps sustained on a mid-range phone; no gesture conflicts; all touch targets ≥ 44 px. |

### Phase 7: Stretch scenes

| | |
|---|---|
| Objective | Beyond Technology, then Achievements & Leadership, then Origin. |
| Dependencies | Phase 4; your audio recording for Scene 8 (optional). |
| Completion criteria | Each scene meets the same budgets and has its reduced-motion still, portrait keyframe and description text. |

### Phase 8: Audio

| | |
|---|---|
| Objective | Opt-in sound per §I. |
| Dependencies | Phase 4; Scene 8 for the violin concept. |
| Testing | Autoplay behaviour in Chrome, Safari, Firefox; tab hide/show; persistence; reduced-motion rules. |
| Completion criteria | No audio before a gesture in any browser; total audio ≤ 1.1 MB. |

### Phase 9: Polish

| | |
|---|---|
| Objective | Bloom on High, intro refinements, loading crossfades, route-reveal ending, transition timing. |
| Dependencies | Phases 4 to 8. |
| Completion criteria | High-tier visuals approved by you; budgets still met. |

### Phase 10: Production hardening

| | |
|---|---|
| Objective | Launch readiness. |
| Components | CI budgets (§N.5), security headers and CSP, caching headers, OG capture, error pages, final content review (no `TBD` in required fields), deployment. |
| Completion criteria | All checks green; full device matrix pass; you approve launch. |

---

## R. Conflicts and resolutions

| # | Conflict | Resolution | Label |
|---|---|---|---|
| R-01 | **Cinematic loading vs fast load** | No loading gate. Content is server-rendered and readable at once; the engine loads after first paint; the intro starts after the first 3D frame and is interruptible. No artificial delay anywhere. | [ASSUMPTION] |
| R-02 | **Scroll-driven camera vs accessibility, keyboard, reduced motion** | Scroll is never hijacked: it is native document scroll (smoothed by Lenis only for mouse and trackpad). The camera follows scroll; it never consumes it. All content and controls are DOM. Reduced motion swaps flights for still compositions (§M.5). | [ASSUMPTION] |
| R-03 | **Lenis vs touch devices** | Lenis runs only for fine pointers. Touch stays native (also Lenis's default, `syncTouch: false` [CONFIRMED]). | [ASSUMPTION] |
| R-04 | **Single persistent canvas vs SSR and SEO** | The canvas is client-only (`next/dynamic` with `ssr: false` inside a Client Component [CONFIRMED rule]). Server components render all content. The canvas holds no meaning that is not also in the DOM. | [ASSUMPTION] |
| R-05 | **Post-processing and particle density vs mobile** | Quality tiers (§L.2): post-processing on High only and only from the polish phase; particle counts and shader octaves per tier; runtime downgrade by measured frame rate. | [ASSUMPTION] |
| R-06 | **Audio vs autoplay policy** | Sound is on by default (owner, 2026-12-10) but starts only from a user gesture (any click, tap or key press, the toggle or Enter). Preference persists, and every visit waits for a gesture. | [ASSUMPTION] |
| R-07 | **Live GitHub and LeetCode data vs rate limits and static hosting** | GitHub: build-time fetch, daily revalidation or scheduled rebuild, committed snapshot fallback, optional server-only token. LeetCode: manual values only (no official API; scraping forbidden by its terms [CONFIRMED]). | [ASSUMPTION] |
| R-08 | **Rich 3D content vs crawlable and screen-reader content** | DOM is the source of truth; canvas is `aria-hidden`; every interaction has a DOM equivalent; optional "Describe this scene" text. | [ASSUMPTION] |
| R-09 | **GSAP and R3F both wanting the render loop** | One rAF: GSAP's ticker drives Lenis, ScrollTrigger and R3F (`frameloop="never"` + `advance`). Verified in the Phase 2 spike, with a defined fallback (§D.2). | [ASSUMPTION] |
| R-10 | **Scroll vs manual exploration (focus mode)** | Precedence table (§G.4): scroll first, then focus, then pointer, then intro. Damped targets make hand-over seamless. | [ASSUMPTION] |
| R-11 | **DOM overlays vs canvas pointer events** | Shared `eventSource` on the page wrapper with `eventPrefix="client"` [CONFIRMED props]; pick proxies ignore events that originate on interactive DOM elements. | [ASSUMPTION] |
| R-12 | **drei `Html` labels vs this stack** | The skill reports that with fiber 9.8, drei 10.7 and React 19.2, an `Html` that mounts with its Canvas can come up empty unless portalled [CONFIRMED per `threejs-react-three-fiber`]. Labels are instead DOM elements positioned from projected coordinates written through refs. | [ASSUMPTION] |
| R-13 | **Lenis vs CSS scroll-snap** | Lenis does not support CSS scroll-snap [CONFIRMED README]. No scroll-snap; "dwell" segments in the timeline give the same feeling of arriving. | [ASSUMPTION] |
| R-14 | **ScrollTrigger pinning vs a fixed canvas** | No pinning is needed: the canvas is fixed, and sections are ordinary tall blocks. This avoids pin spacers and refresh-order issues. | [ASSUMPTION] |
| R-15 | **Cinematic experience vs recruiters skimming for under a minute** | Quick View is the first focusable element and always in the HUD; the Arrival panel includes a two-line summary and "Download resume". | [ASSUMPTION] |
| R-16 | **CLAUDE.md suggests `frameloop="demand"` vs the advance-driven loop** | The render gate gives the same effect (render only when needed, pause when hidden or offscreen). CLAUDE.md allows "`frameloop="demand"` or a visibility check" [CONFIRMED]. | [ASSUMPTION] |
| R-17 | **Your all-caps title vs the design skill's advice against all caps** | Your brief wins; the name is the only all-caps text on the site, which makes it the one bold typographic moment. | [ASSUMPTION] |
| R-18 | **`latest` TypeScript (7.0.2) vs `eslint-config-next` (`<6.1.0`)** | Pin TypeScript 6.0.x [CONFIRMED ranges]. | [CONFIRMED] facts; choice [ASSUMPTION] |
| R-19 | **Upgrading three vs `postprocessing`'s `<0.188` cap** | Pin three `~0.187.0`; post-processing deferred [CONFIRMED range]. | [ASSUMPTION] |
| R-20 | **React Compiler vs ref mutation inside `useFrame`** | Keep the compiler off (it is off by default in Next 16 [CONFIRMED]); revisit after launch. | [ASSUMPTION] |
| R-21 | **Showcasing internship work vs confidentiality** | Megabot is Genworx's internship project (1P, 2P [CONFIRMED]). Confirm what may be shown publicly; show only public facts and links (C-09). | [ASSUMPTION] |
| R-22 | **Resume files hold private data vs a public site** | Never publish DOB, gender, photo or the TnP office contact. Phone number by decision T-05. | [ASSUMPTION] |
| R-23 | **"In progress" items vs static builds** | Status comes from data plus build date; a scheduled weekly rebuild (needed anyway for GitHub on static hosts) keeps it current. Update data when the Genworx internship ends (Jan 2027). | [ASSUMPTION] |
| R-24 | **Mobile browser toolbar resizes vs ScrollTrigger refresh** | Use small/large viewport units (`svh`/`lvh`) for section heights and ScrollTrigger's option to ignore mobile toolbar resizes (to be verified in the GSAP docs in Phase 2). | [ASSUMPTION] |

---

## S. Risk register

Likelihood and impact: H high, M medium, L low. [ASSUMPTION] throughout.

| ID | Risk | L | I | Mitigation | Phase |
|---|---|---|---|---|---|
| S-01 | Mid-range phones cannot hold 30 fps with the intended look. | M | H | Spike on a real phone in Phase 2; tiered counts; baked nebula; idle sleep; Static tier as floor. | 2, 6 |
| S-02 | The `advance()`-driven single loop misbehaves (time units, drei helpers expecting R3F's own loop). | M | M | Prove in Phase 2; documented fallback where R3F owns the loop. | 2 |
| S-03 | Scope: nine bespoke scenes is a lot of work for one person. | H | H | MVP set of six; stretch scenes later; shared planet shader and object kit; scenes are data-driven. | 0, 4, 7 |
| S-04 | Inaccurate or overstated content on a public site. | M | H | §C table; `sources` on every record; validation test; your sign-off before launch. | 0, 10 |
| S-05 | Dependency peer-range breakage (React 19.4, three 0.188, TS 7). | M | M | Pinned ranges; `npm ls` in CI; upgrade deliberately. | 1, 10 |
| S-06 | iOS Safari: WebGL context loss under memory pressure; viewport resize jitter. | M | M | Region unmounting and disposal; context-loss recovery; `svh`/`lvh` units; test on a real iPhone. | 2, 6 |
| S-07 | Text contrast fails over bright frames (galaxy core, nebula). | M | M | Plate scrims; keyframes keep text areas dark; automated and manual contrast checks. | 4 |
| S-08 | Shader compile hitches on first sight of a region. | M | M | `compileAsync` warm-up when a region mounts, one region ahead. | 4 |
| S-09 | GitHub rate limiting or outage during builds. | L | L | Snapshot fallback; optional token. | 5 |
| S-10 | The visual result does not feel premium enough. | M | H | Art-direction checkpoints with screenshots for your approval: end of Phase 2 (starfield and Core) and after the Arrival and Project Galaxy regions. | 2, 4 |
| S-11 | Accessibility regressions as scenes are added. | M | H | axe and keyboard tests in CI; DOM-first architecture. | 3 onward |
| S-12 | Bundle growth (drei pulls in more than expected). | M | M | Named imports; analyser per phase; CI chunk budgets. | 1 onward |
| S-13 | Font licence or axis assumptions wrong. | L | L | Verify in Phase 1; alternative font named. | 1 |
| S-14 | Audio licensing problems. | L | M | Own recordings and synthesis; credits file. | 8 |
| S-15 | Private data leaks (phone, DOB) through the resume download or metadata. | L | H | Decision T-05; review of `public/resume/` and metadata before launch. | 10 |
| S-16 | Stale "in progress" statuses and CGPA after launch. | M | L | `asOf` fields; weekly rebuild; update checklist tied to resume updates. | 10 |
| S-17 | Next 16.2 to 16.5 changes affect caching or routing assumptions. | M | L | Read the release notes at scaffold time (R-V5). | 1 |

---

## T. Decisions requiring your approval

Each has a recommended default. Reply with the numbers you accept or change.

| # | Decision | Recommended default |
|---|---|---|
| T-01 | Resolve the content discrepancies C-01 to C-38. | Use the "Proposed default" column in §C; the open questions are listed in T-02 to T-04. |
| T-02 | Projects in the galaxy. | Megabot, Annvaya, Cinema Demand platform, Smart MCQ Solver, Marketplace Web Application, Trekking app. |
| T-03 | Unverified summary items: Minor in Management, OCR in Megabot, Next.js and Docker skills, "embeddings", district-level badminton, 230+ LeetCode, "professional" violinist. | Leave all out until you confirm each. Supply the current LeetCode count and date. |
| T-04 | Annvaya: spelling, and whether you built the RAG chatbot mentioned only in the TnP resume. | "Annvaya"; RAG chatbot omitted unless you confirm it was your work. |
| T-05 | Resume download and phone number. | Offer the 1-page resume. Provide a copy without your phone number for the site (the current PDFs include it). Never publish the TnP resume. |
| T-06 | Hosting. | Vercel. |
| T-07 | MVP scene set. | Arrival, Education, Experience, Project Galaxy, Skills (lite), Contact. Stretch order: Beyond Technology, Achievements & Leadership, Origin. |
| T-08 | Lenis. | Use it for mouse and trackpad only; native scroll on touch. Drop it if the Phase 2 spike shows it is unnecessary. |
| T-09 | Post-processing. | None in the MVP; Bloom + Vignette on the High tier in the polish phase. |
| T-10 | Loop ownership. | GSAP ticker as the single loop driving R3F via `advance` (proved in Phase 2, fallback defined). |
| T-11 | TypeScript version. | 6.0.x (not 7.x), because of `eslint-config-next`'s peer range. |
| T-12 | Styling. | Tailwind CSS v4 with tokens generated from `config/tokens.ts`. |
| T-13 | Visual direction. | "Spectral survey" palette (§K.2) and annotation plates (§K.6). |
| T-14 | Typeface. | Geologica (one family). Alternative: Schibsted Grotesk. |
| T-15 | GitHub integration. | Build-time fetch of a curated repo list with a committed snapshot fallback. You choose the featured repos. |
| T-16 | LeetCode integration. | Manual values with an "as of" date. Consider changing the auto-generated username before launch. |
| T-17 | Audio. | **Changed 2026-12-10 (owner): on by default**, the toggle turns it off (was: off by default, opt-in). Starts on the first gesture, synthesised UI tones, an ambient bed, and a violin phrase recorded by you for Scene 8. |
| T-18 | Leadership placement. | Add to Scene 7 as "Achievements & Leadership". |
| T-19 | Quick View route. | `/quick`, canonical to `/`. |
| T-20 | Test and CI tooling (new dev dependencies). | Vitest, Playwright, @axe-core/playwright, @lhci/cli. |
| T-21 | Analytics. | None now; a cookieless option behind a flag later. |
| T-22 | React Compiler. | Off. |
| T-23 | Show Class XII / X results and school names. | Quick View only, without school names. |
| T-24 | Wildlife Ecology 99% and AI tooling list (Claude Code, Copilot, Antigravity). | Wildlife Ecology in Quick View only; AI tooling omitted. |
| T-25 | Domain name. | `TBD` (needed for canonical URLs, sitemap and OG). |

---

*End of blueprint. Implementation starts only after your explicit approval.*
