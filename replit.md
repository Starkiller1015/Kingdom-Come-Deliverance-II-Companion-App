# KCD Codex — Kingdom Come: Deliverance II Companion App

A comprehensive companion web app for Kingdom Come: Deliverance II. Covers alchemy, herbs, horses, NPCs, dice, the interactive map of Bohemia & Kuttenberg, and survival guides. Dark-mode medieval UI with KCD2-accurate content throughout.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite, Tailwind CSS, Wouter routing, Cinzel/Crimson Text fonts
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `artifacts/kcd-companion/` — React+Vite frontend (all pages)
- `artifacts/api-server/src/routes/` — Express route handlers (one file per section)
- `lib/db/src/schema/` — Drizzle table schemas (potions, herbs, horses, npcs, dice, guides, map_markers, ingredients, favorites, notes)
- `artifacts/kcd-companion/src/pages/` — Page components per section
- `artifacts/kcd-companion/src/components/` — Shared components (NpcAvatar, SectionHero, AppLayout, GlobalSearchDialog)
- `artifacts/kcd-companion/public/images/heroes/` — AI-generated section hero images

## Architecture decisions

- Contract-first API: OpenAPI spec drives Orval codegen → React Query hooks + Zod schemas used by both server and client
- All game data lives in PostgreSQL — no hardcoded data in the frontend except map settlements/regions (in `map/index.tsx` for performance)
- NPC avatars use deterministic gradient + initials fallback (no portrait images needed)
- Map is a fully custom canvas with SVG rivers, CSS terrain gradients, parchment overlay, draggable + zoomable
- Section hero images are loaded from `/public/images/heroes/` with graceful `onError` fallbacks

## Product

- **Alchemy**: Browse 13 KCD2 potions with ingredients, brewing steps, difficulty, effects. Filter by difficulty/effect.
- **Herbs**: 15 herbs with regions, rarity, nearby alchemy benches, common uses. Filter by KCD2 region.
- **Horses**: 15 mounts with speed/stamina/courage/capacity stats, acquire method, price, coat colour.
- **NPCs**: 15 KCD2 characters (Hans Capon, Bernard, Markvart, Žofie, Gregor, Theresa...) with role, faction, quests, services. Per-NPC notes with voice dictation.
- **Dice**: 12 dice sets with rarity, effects, how to obtain.
- **Map**: Interactive draggable/zoomable map with 12 KCD2 settlements (Kuttenberg, Trosky, Bohdaneč...), 36 markers across 5 categories, Elbe/Vrchlice rivers, region overlays.
- **Guides**: 9 KCD2 guides covering combat, economy, alchemy, Kuttenberg, companion, stealth, lockpicking, horses, charisma.
- **Favorites & Notes**: Save any item to favorites; attach notes (with voice dictation) to NPCs.
- **Global search**: Searches across all sections simultaneously.

## KCD2 Map Geography

- Kuttenberg (Kutná Hora) — major silver mining city, centre-right of map
- Trosky Castle — iconic twin-towered ruin, NW
- Bohdaneč — midway market town
- Čáslavský Dvůr — Hans Capon's horse stud estate
- Malešov, Zásmuky, Semine, Uhlíře Janovice, Kolín, Skřivaň
- Sedlec Monastery — Cistercian monastery north of Kuttenberg
- Rivers: Labe (Elbe) — major W-E river; Vrchlice — through Kuttenberg; Doubrava — western
- Regions: Trosky Highlands, Bohemian Midlands, Kuttenberg District, Elbe Valley, Czech-Moravian Border

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- Dice `faces` column is JSONB — use `'[1,2,3,4,5,6]'::jsonb` syntax in SQL inserts, NOT `ARRAY[...]`
- Guide/dice large SQL inserts can silently fail if single-quote escaping is inconsistent — use batched single inserts per row for complex content
- Map settlements and regions are hardcoded in `artifacts/kcd-companion/src/pages/map/index.tsx` (not from DB)
- NPC portraits fall back to gradient + initials — `NPC_PORTRAITS` object in `NpcAvatar.tsx` can be left empty
- All data is KCD2-specific as of the full remake — do not mix KCD1 content

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
