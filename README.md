# 3D Portfolio

[![3D Portfolio](app/opengraph-image.jpg)](https://3dportfolio-three-beta.vercel.app/)

My work laid out as a universe you scroll through. Nine scenes cover my education, experience, projects and more, each built around its own object in space.

**[Explore it live](https://3dportfolio-three-beta.vercel.app/)** · In a hurry? **[Read the one-page version](https://3dportfolio-three-beta.vercel.app/quick)**

## What's interesting inside

- **Scroll drives the camera.** Each scene has separate camera positions for landscape and portrait screens.
- **It adapts to your device.** Three quality tiers change resolution, star count and effects, and a static mode skips WebGL entirely.
- **It rests when you do.** Rendering stops once nothing on screen is changing.
- **There's a plain version.** `/quick` puts every fact on one printable page, with no 3D code loaded.
- **Content is separate from code.** Everything about me lives in typed files under `data/`.

## Built with

Next.js, React, TypeScript, Three.js, React Three Fiber, GSAP, Lenis, Zustand and Tailwind CSS. Tested with Vitest and Playwright.

## Run it

Needs Node.js 22.

```bash
npm install
npm run dev
```

Then open http://localhost:3000. No environment variables are required; `.env.example` lists the optional ones.

| Command | What it does |
|:--|:--|
| `npm run check` | Type check, lint and unit tests |
| `npm run test:e2e` | Browser tests |
| `npm run build` | Production build |

The full design is in [docs/BLUEPRINT.md](docs/BLUEPRINT.md).
