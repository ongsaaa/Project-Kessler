# Life Systems Simulator (Path Sandbox)

Life Systems Simulator is a deterministic, rules-based sandbox where students add timeline decisions and watch state changes with clear explanations.

## Stack

- Next.js App Router + TypeScript
- TailwindCSS
- Zustand for client state
- Zod for catalog validation
- Vitest for engine unit tests

## Run Locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

`npm run dev` is configured for lower RAM/CPU usage (Webpack mode).  
If your machine has headroom and you want faster rebuilds, use `npm run dev:turbo`.

## Test

```bash
npm test
```

## Build

```bash
npm run build
```

`npm run build` also uses a lower-memory Webpack profile by default.  
Optional fast path: `npm run build:turbo`.

## Product Summary

- Timeline board with years/ages
- Decision palette: SAT, IELTS, Apply, Enroll, Work, Advance Year
- State panel with money/stress/credentials/enrollments
- Messages panel explaining each deterministic state transition
- Scenario save/load in browser localStorage and scenario duplication
