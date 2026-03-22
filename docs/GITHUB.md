# Publish to GitHub (no secrets)

## Push to **Mana-Mori** (empty repo on GitHub)

Canonical remote: [github.com/manamori-arch/Mana-Mori](https://github.com/manamori-arch/Mana-Mori) · clone URL `https://github.com/manamori-arch/Mana-Mori.git`

From your project folder (after installing [Git for Windows](https://git-scm.com/download/win)):

```powershell
cd path\to\hh

git init
git branch -M main
git add .
git status
# Confirm .env / .env.local are NOT listed — only .env.example is OK

git commit -m "Initial commit: Convo Prep MVP"

git remote add origin https://github.com/manamori-arch/Mana-Mori.git
git push -u origin main
```

If `origin` already points somewhere else:

```powershell
git remote set-url origin https://github.com/manamori-arch/Mana-Mori.git
git push -u origin main
```

Sign in when Git prompts (browser or PAT). Use a [personal access token](https://github.com/settings/tokens) as the password if HTTPS asks for credentials.

---

## What stays out of git

- **`.env`**, **`.env.local`**, and any **`.env.*`** except **`.env.example`** (see root `.gitignore`).
- Never paste API keys into code, README, or `docs/API_EXAMPLES.http` with real values.

## Before the first commit (quick check)

From the project root, after `git add`:

1. **`git status`** — you should **not** see `.env` or `.env.local`.
2. **`git diff --cached --name-only`** — should **not** list any file named `.env` (without `.example`).

If `.env` appears, run `git reset HEAD .env` and keep using `.env.example` only.

## Create the repo and push

Install [Git for Windows](https://git-scm.com/download/win) if you do not have `git` yet. Optionally install [GitHub CLI](https://cli.github.com/) (`gh`).

```powershell
cd path\to\hh

git init
git branch -M main
git add .
git status
# Confirm no .env files are staged

git commit -m "Initial commit: Convo Prep MVP"
```

### Option A — GitHub CLI (creates the repo on GitHub)

```powershell
gh auth login
gh repo create convo-prep --public --source=. --remote=origin --push
```

Use another name instead of `convo-prep` if that name is taken.

### Option B — GitHub website

1. On GitHub: **New repository** → name it (e.g. `convo-prep`) → **Create** (no README if you already committed one locally).
2. Then:

```powershell
git remote add origin https://github.com/YOUR_USERNAME/convo-prep.git
git push -u origin main
```

## After cloning elsewhere

```powershell
copy .env.example .env
# Edit .env with your own DATABASE_URL, JWT_SECRET, API keys — never commit .env
```
