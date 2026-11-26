# VoltShop Demo

> **Fictional product, workshop use only.** VoltShop Demo is a made-up electronics store built for a hands-on
> Claude Code workshop. The products, people and orders are invented. There are no real payments.

A small full-stack web app: a React + TypeScript storefront and a FastAPI + SQLite API. In the workshop you
use Claude Code to set the repo up, build features from the PRD in [`docs/PRD.md`](docs/PRD.md), fix bugs, add
tests and review a change before it ships.

## What you need

- Claude Code, installed and signed in (`claude --version`, then `/status` inside Claude Code)
- Git
- Node.js 22.12 or newer
- Python 3.11 or newer
- macOS, Windows (PowerShell or Git Bash) or Linux. Docker isn't needed.

## Get the code and run it

You get the code as a single git bundle file, `voltshop-demo.bundle`. Cloning it gives you every workshop
branch.

```bash
git clone voltshop-demo.bundle voltshop-demo
cd voltshop-demo
git switch ex1-start
npm run setup      # Python venv, packages and demo data (takes a few minutes the first time)
npm run check      # confirms your laptop is ready
npm run dev        # API on :8000, storefront on :5173
```

Open <http://localhost:5173>. Press `Ctrl+C` in the terminal to stop both servers.

### Demo accounts

All accounts use the password `demo1234`.

| Email | Role |
| --- | --- |
| `alice@voltshop.test` | Customer |
| `bob@voltshop.test` | Customer |
| `admin@voltshop.test` | Store admin |

## Everyday commands

| Command | What it does |
| --- | --- |
| `npm run setup` | Install everything and load the demo data. Safe to run again. |
| `npm run check` | Check Node, Git, Claude Code, Python and the install. |
| `npm run dev` | Start the API and the storefront together. |
| `npm test` | Run all tests (pytest and Vitest). |
| `npm run test:backend` / `npm run test:frontend` | Run one side only. |
| `npm run lint` | Ruff, TypeScript and Prettier checks. |
| `npm run db:reset` | Delete all data and load the demo data again. |

API docs (Swagger UI) are at <http://127.0.0.1:8000/docs> while `npm run dev` is running.

## Workshop branches

Each exercise starts from its own `-start` branch, so everyone begins from the same code. Each `-done`
branch shows one finished version, if you fall behind or want to compare.

| Exercise | Start from | Finished version |
| --- | --- | --- |
| Ex1 Set up the repo for Claude | `ex1-start` | `ex1-done` |
| Ex2 Build product search from the PRD | `ex2-start` | `ex2-done` |
| Ex3 Fix the cart and add tests | `ex3-start` | `ex3-done` |
| Ex4 Review and ship the order history change | `ex4-start` | `ex4-done` |
| Ex5 Extend Claude Code | `ex5-start` | `ex5-done` |

`main` is the reviewed base that Ex4 compares against. Don't work on it directly.

**Move to the next exercise.** Commit your work first. It stays on your local branch.

```bash
git add -A
git commit -m "My Ex2 work"
git switch ex3-start
```

Then start a new Claude Code session (or run `/clear`) so Claude starts with a clean context.

**Catch up.** `git switch ex2-done` shows the finished version of Ex2.

**Start an exercise again.** `git switch ex2-start` then `git reset --hard origin/ex2-start`. This throws
away your changes on that branch.

`npm run dev` picks up branch changes automatically. If the storefront looks stale, refresh the browser.

## Use your own remote (optional)

You can keep your work in GitHub, GitLab, Azure DevOps or anything else. Add it as a second remote and leave
`origin` pointing at the bundle, because `/security-review` compares your branch with `origin`'s default
branch.

```bash
git remote add mine <your-repo-url>
git push mine ex2-start
```

## Project layout

```text
backend/            FastAPI app
  app/main.py       app setup and routers
  app/routers/      HTTP endpoints (thin)
  app/services/     business rules (cart, checkout)
  app/models.py     database tables (SQLModel)
  app/schemas.py    request and response bodies
  app/seed.py       demo data loader
  tests/            pytest tests and fixtures
frontend/           React + TypeScript storefront (Vite)
  src/pages/        one component per page
  src/components/   shared components
  src/api/          API client and types
docs/PRD.md         product requirements used in the exercises
scripts/            the npm run commands (plain Node, works on every OS)
```

## Troubleshooting

| Problem | Fix |
| --- | --- |
| `Port 5173 is in use` or `address already in use` | Another copy is running. Stop it with `Ctrl+C`, or close the other terminal. |
| Setup can't find Python on Windows | Install Python 3.11+ from python.org and tick "Add python.exe to PATH", or make sure `py -3 --version` works. |
| `pip install` or `npm ci` fails on the office network | Set your proxy (`HTTPS_PROXY` for pip; `npm config set proxy` and `https-proxy` for npm), then run `npm run setup` again. |
| You keep getting signed out | `backend/.env` is missing. Run `npm run setup` to recreate it. |
| The data looks wrong after experimenting | `npm run db:reset` |
| `npm run dev` says the app isn't set up | Run `npm run setup` first. |
