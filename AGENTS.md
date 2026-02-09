# AGENTS.md

## Purpose
This repo contains the MVP for **Life Systems Simulator** (deterministic student path sandbox).

## Commands
- Install: `npm install`
- Dev server: `npm run dev`
- Tests: `npm test`
- Lint: `npm run lint`
- Build: `npm run build`

## Project Layout
- `src/app/`: Next.js App Router entrypoints and global styles.
- `src/core/engine/`: deterministic simulation engine (pure functions only).
- `src/core/engine/rules/`: focused rule modules (eligibility, costs, time, stress).
- `src/data/catalogs/`: static sample JSON catalogs validated by Zod.
- `src/store/`: Zustand store wiring engine to UI.
- `src/ui/`: app shell, timeline, palette, and panels.
- `src/tests/`: Vitest unit tests.

## Conventions
- Keep engine functions pure and deterministic.
- Validate catalog JSON with Zod before usage.
- Keep UI simple and readable with Tailwind utility classes.
- Avoid adding recommendation/AI behavior.
- Preserve the 3-university and 2-major sample scope unless explicitly requested otherwise.