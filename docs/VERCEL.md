# Deploy on Vercel

This app is a standard **Next.js** project. Vercel will run `npm run build` and host the API routes.

## 1. Database (required)

Vercel does **not** run the Docker Postgres from `docker-compose.yml`. Use a hosted PostgreSQL instance and point **`DATABASE_URL`** at it.

Good options (pick one):

| Provider | Notes |
|----------|--------|
| [Neon](https://neon.tech/) | Free tier, use the **pooled** connection string for serverless. |
| [Supabase](https://supabase.com/) | Postgres + dashboard; use the connection string (often port `5432`, SSL). |
| [Vercel Postgres](https://vercel.com/docs/storage/vercel-postgres) | Native Vercel integration. |

Create a database, then apply the schema **once** from your laptop (or CI) with production credentials:

```bash
# Do NOT commit secrets. Set DATABASE_URL to your hosted DB, then:
npx drizzle-kit push
```

## 2. Connect the GitHub repo

1. Go to [vercel.com](https://vercel.com) and sign in with GitHub.
2. **Add New Project** → import **`manamori-arch/Mana-Mori`** (or your fork).
3. Framework: **Next.js** (auto-detected). Root directory: **`.`** (default).
4. **Deploy** (first deploy may fail until env vars are set — add them in step 3 and redeploy).

## 3. Environment variables

In the project on Vercel: **Settings → Environment Variables**. Add for **Production** (and **Preview** if you want PR previews to work):

| Name | Required | Example / notes |
|------|----------|------------------|
| `DATABASE_URL` | Yes | Hosted Postgres URL (often must include `?sslmode=require`). |
| `JWT_SECRET` | Yes | Random string, **16+ characters** (same as local). |
| `OPENAI_API_KEY` | No | If empty, question generation uses the built-in mock bundle. |
| `CRUSTDATA_API_KEY` | No | If empty, speaker search uses mock candidates. |
| `OPENAI_MODEL` | No | Default: `gpt-4o-mini`. |
| `CRUSTDATA_SOCIAL_TIMEOUT_MS` | No | See below. |

**Do not** paste keys into the repo. Set them only in the Vercel UI (or linked secrets store).

### Speaker enrich + Vercel timeouts

The Crustdata social-posts call can be **slow** (often 30–60s). On **Vercel Hobby**, serverless functions are limited to about **10 seconds**, so enrich usually **times out** unless you upgrade or shorten the wait.

- By default, when `VERCEL=1` and `CRUSTDATA_SOCIAL_TIMEOUT_MS` is unset, the app uses a **shorter** client timeout so the function fails cleanly instead of being cut off mid-request.
- On **Pro**, you can set `CRUSTDATA_SOCIAL_TIMEOUT_MS` higher (e.g. `55000`) and rely on a higher route `maxDuration` if your plan allows.

## 4. Redeploy

After saving env vars, trigger **Redeploy** on the latest deployment (or push a small commit).

## 5. Smoke test

1. Open your `*.vercel.app` URL.
2. **Register** a user, fill **Profile**, run **Speaker search** (mock data works without API keys).
3. Confirm a speaker and open **Results**.

If anything returns 500, check **Vercel → Deployment → Logs** and confirm `DATABASE_URL` / `JWT_SECRET` are set for the right environment (Production vs Preview).

## Optional: custom domain

**Settings → Domains** in the Vercel project.
