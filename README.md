# Convo Prep (MVP)

Full-stack app to prepare for conversations: confirm a speaker from public data (Crustdata or mock), capture your goals, run a lightweight connection pass, and generate **personalized open-ended questions** with short “why it works” notes (OpenAI or mock).

## Stack

- **Next.js 15** (React, App Router, API routes)
- **Tailwind CSS 4**
- **PostgreSQL** + **Drizzle ORM**
- **OpenAI** (`gpt-4o-mini` by default)
- **Crustdata** People Search (`POST https://api.crustdata.com/screener/person/search`)

## Quick start

1. Copy environment:

   ```bash
   cp .env.example .env
   ```

   Set `JWT_SECRET` (16+ chars) and optionally `OPENAI_API_KEY`, `CRUSTDATA_API_KEY`.

2. Start Postgres:

   ```bash
   docker compose up -d
   ```

3. Install and push schema:

   ```bash
   npm install
   npx drizzle-kit push
   ```

4. Run the app:

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000).

**Auth middleware:** `/profile`, `/speaker-search`, and `/results/*` require a valid session cookie. Unauthenticated visitors are sent to `/login?from=…` and return to the original path after signing in.

**Recent posts:** With `CRUSTDATA_API_KEY` set, confirming a speaker triggers `POST /api/speaker/enrich`, which calls Crustdata’s [Social Posts by Person](https://docs.crustdata.com/docs/discover/people-data-api/) endpoint (`GET /screener/social_posts`, `Authorization: Token`). Snippets are merged into `recentTopics` before save. Tune wait time with `CRUSTDATA_SOCIAL_TIMEOUT_MS` (default 55000).

## Routes

| UI | Purpose |
|----|---------|
| `/` | Home |
| `/login` | Register / email login |
| `/profile` | Interests (tags), background, goals |
| `/speaker-search` | Search → pick candidate → save |
| `/results/[id]` | Insights + generated questions |

## API (MVP)

| Method | Path | Notes |
|--------|------|--------|
| `POST` | `/api/auth/register` | `{ email, password }` |
| `POST` | `/api/auth/login` | `{ email, password }` |
| `POST` | `/api/auth/logout` | Clears session cookie |
| `GET` | `/api/auth/me` | Current user |
| `GET` / `PUT` | `/api/profile` | User interests / background / goals |
| `POST` | `/api/speaker/search` | `{ name, company?, title? }` |
| `POST` | `/api/speaker/select` | `{ candidate }` — full candidate from search |
| `POST` | `/api/generate-questions` | `{ speakerId }` |
| `POST` | `/api/speaker/enrich` | `{ linkedinUrl }` — recent post snippets (slow) |

The same three handlers are also exposed **without** the `/api` prefix via rewrites: `/speaker/search`, `/speaker/select`, `/generate-questions`, `/speaker/enrich` (same method and body).

Example payloads: [`docs/API_EXAMPLES.http`](docs/API_EXAMPLES.http).

## Mock vs live

- **No `CRUSTDATA_API_KEY`:** search returns **mock** candidates so the flow works offline.
- **No `OPENAI_API_KEY`:** questions use a **static mock bundle** shaped like the real API output.

## Folder structure

```
app/                 # Pages + API routes
components/          # Nav, logout
lib/
  auth/              # Password + JWT session cookie
  db/                # Drizzle schema + client
  api/               # Shared API helpers
  validation/        # Speaker candidate parsing
  crustdata.ts       # Crustdata client + mock fallback
  connection-engine.ts
  questions.ts       # OpenAI + mock fallback
docs/API_EXAMPLES.http
docs/VERCEL.md
```

## Deploy (Vercel)

1. Create a **hosted PostgreSQL** database (e.g. [Neon](https://neon.tech/), [Supabase](https://supabase.com/)) — not the local Docker DB.
2. Run **`npx drizzle-kit push`** once against production `DATABASE_URL` (from your machine; do not commit the URL).
3. In [Vercel](https://vercel.com), import this GitHub repo and set **`DATABASE_URL`**, **`JWT_SECRET`** (16+ chars), and optional **`OPENAI_API_KEY`** / **`CRUSTDATA_API_KEY`**.

Step-by-step: [`docs/VERCEL.md`](docs/VERCEL.md).

## GitHub / secrets

Upstream repo: **[manamori-arch/Mana-Mori](https://github.com/manamori-arch/Mana-Mori)** (`https://github.com/manamori-arch/Mana-Mori.git`). Do **not** commit `.env` or real API keys. See [`docs/GITHUB.md`](docs/GITHUB.md) for push steps and a pre-push checklist.

## License

MIT (adjust as needed).
