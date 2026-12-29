# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

- `npm run dev` — Vite dev server on port 8080 (host `::`)
- `npm run build` — production build to `dist/` (`build:dev` for development mode)
- `npm run lint` — ESLint over the repo
- `npm run preview` — serve the built output

Run npm run typecheck, npm run build and npm run test:e2e. Deployed on Vercel (https://abhiix0.vercel.app/).

## Architecture

Single-page personal portfolio: React 18 + TypeScript + Vite (SWC) + Tailwind 3. The `@` alias maps to `src/`.

- `src/App.tsx` sets up React Router with only `/` (`pages/Index.tsx`) and a `*` NotFound route.
- Index owns the navigation and live motion preferences. Native anchors lead to About, Projects, Contact and individual chapters.
- Maintain project evidence in src/data/projects.ts and the seven groups in src/data/skills.ts.
- Register ScrollTrigger once in main.tsx. Revert scoped motion on cleanup. Keep demos local and preserve manual choices.
- Use the README verification sequence for each release.
