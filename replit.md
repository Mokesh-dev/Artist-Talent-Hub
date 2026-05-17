# Kalavidara-Balaga

A Folk Artist Talent Hub mobile app celebrating Indian folk art and artists, with Gen-AI features powered by OpenAI.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm --filter @workspace/kalavidara-balaga run dev` — run the Expo mobile app (port 20570)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Mobile: Expo SDK 54, Expo Router (file-based routing)
- API: Express 5 + OpenAI SDK (GPT-4o-mini)
- DB: PostgreSQL + Drizzle ORM (not used in first build — AsyncStorage for mobile)
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `artifacts/kalavidara-balaga/` — Expo mobile app
  - `app/(tabs)/` — 4 tabs: Discover, Showcase, Kalai AI, Profile
  - `app/artist/[id].tsx` — artist detail + booking
  - `app/generate-bio.tsx` — AI bio generator
  - `app/add-artwork.tsx` — add artwork to gallery
  - `context/AppContext.tsx` — global artist/artwork state (AsyncStorage)
  - `context/ChatContext.tsx` — Kalai AI chat state
  - `constants/colors.ts` — warm terracotta/saffron palette
- `artifacts/api-server/src/routes/ai.ts` — AI endpoints (chat, bio, describe)
- `lib/api-spec/openapi.yaml` — OpenAPI spec (source of truth)

## Architecture decisions

- AsyncStorage used for all mobile persistence (no DB needed for MVP)
- OpenAI calls made server-side (API key stays safe on backend)
- Expo Router web preview enabled via `ensurePreviewReachable = "/"` in artifact.toml
- `@workspace/api-client-react` used for generated React Query hooks
- Color palette: primary `#C84B31` (terracotta), secondary `#E8A838` (saffron), accent `#2D6A4F` (forest green)

## Product

- **Artist Discovery**: Browse and search Indian folk artists by art form (Yakshagana, Bharatanatyam, Kathakali, Madhubani, etc.)
- **Artist Profiles**: Full profiles with bio, artworks gallery, ratings, location
- **Showcase Gallery**: Browse folk artwork from all artists
- **Kalai AI Chat**: AI assistant (GPT-4o-mini) knowledgeable about Indian folk arts
- **AI Bio Generator**: Generate artist bios from basic info using AI
- **Booking Requests**: Send booking requests to artists directly from the app
- **Create Profile**: Artists can create their own profile

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- Expo workflow requires `ensurePreviewReachable = "/"` (not `/status`) in artifact.toml — Metro's web server serves `/` but not `/status`
- `expo-symbols` and `expo-router/unstable-native-tabs` must NOT be imported at module level — use Feather icons as fallback for all platforms
- `lib/api-zod/src/index.ts` must use `export type` for types from `./generated/types` to avoid naming conflicts with Zod schemas from `./generated/api`
- OpenAI package must be in `dependencies` (not just devDependencies) of `@workspace/api-server`

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
- OpenAI env vars: `AI_INTEGRATIONS_OPENAI_BASE_URL` and `AI_INTEGRATIONS_OPENAI_API_KEY`
