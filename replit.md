# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Primary product is **StudySync** — a full-featured student daily scheduler web app (React + Vite + Tailwind). Dark navy blue theme matching puzzle-genius-suite design.

## StudySync App (`artifacts/student-scheduler`)

### Features
- **Dashboard**: Live clock, daily quote, XP/level stats, Current Task, Daily Tip, Quick Focus Pomodoro timer
- **Tasks**: Create/complete/delete custom tasks with category, priority, due date — earn 10 XP per completion
- **Goals**: Track long-term objectives, mark complete for 25 XP bonus
- **Schedule**: Monthly calendar + click date to see/tick off the day's pre-built schedule blocks; "Auto-Plan Day" reveals the schedule
- **Analytics**: Completion rate, tasks done, daily average, top category, weekly bar chart, areas for improvement
- **Puzzles (Mental Conditioning)**: 7 types — Logic, Aptitude, Math, Pattern Recognition, Memory Card Game, Word Scramble, Breathing & Relax — each earns 5 XP per solve
- **Focus Space**: Pomodoro timer (25/5 min) with circular ring, 5 ambient sounds via Web Audio API (Rain/Forest/White Noise/Cafe/Ocean), Volume slider, YouTube Lofi & Spotify Deep Focus external links
- **Settings**: Profile editor (name, avatar, dinner time), all profiles view, XP breakdown
- **Multi-user**: Up to N profiles, each with separate XP/tasks/goals/schedule stored in localStorage

### XP System
- XP per task completion: 10
- XP per puzzle solve: 5
- XP per focus session: 15
- XP per goal completion: 25
- Level thresholds: [0, 100, 250, 450, 700, 1000, 1400, 1900, 2500, 3200, 4000]

### Data / Storage
- All data in `localStorage` with `zs_` prefix — no backend required for the frontend
- Profiles: `zs_profiles`, active user: `zs_active_user`
- Per-user: `zs_stats_{id}`, `zs_tasks_{id}`, `zs_goals_{id}`, `zs_puzzle_{id}_{type}`, `zs_sched_{id}_{date}`

### Key Files
- `src/App.tsx` — sidebar nav + routing + profile switcher panel
- `src/lib/data.ts` — all types, schedule generation, XP/level helpers, tips, quotes
- `src/lib/storage.ts` — localStorage CRUD for all entities
- `src/lib/puzzles.ts` — puzzle question banks (50+ aptitude Qs, math generator, anagram challenge)
- `src/pages/` — one file per page

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
