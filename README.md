# Fixlane

An agent that suggests, a supervisor who decides.

## Campus Maintenance Ticket Triage Agent

SWE 485 course project (King Saud University). A reporter submits a maintenance ticket; one
AI triage agent reads it, uses read-only tools to look at recent tickets, room history and
available technicians, and returns a **suggestion** — category, priority, possible duplicate,
technician, draft reply and a short reason. A supervisor **approves or edits** that suggestion
before anything is saved or assigned. The agent never writes.

- Rules for humans and agents working here: [`AGENTS.md`](AGENTS.md)
- Requirements (FR/NFR, user stories, acceptance scenarios): [`specs/spec.md`](specs/spec.md)
- Architecture, schema, API, agent design: [`specs/plan.md`](specs/plan.md)
- Task ledger with progress: [`specs/tasks.md`](specs/tasks.md)
- Requirement → task → test matrix: [`specs/traceability.md`](specs/traceability.md)

All data is synthetic: three fictional users, six technicians and twelve tickets. There is no
connection to any real KSU system.

## Run it (step by step)

Five steps from a fresh clone to a running app. DevAI is the only default model provider: every
ticket submission calls it, so you need its base url, model id and key before the app will start.

### 1. Prerequisites

- Node.js 24 (any current LTS works) and npm 10+
- git
- Your DevAI API settings: the OpenAI-compatible base url (for example `https://your-devai-host/v1`),
  the model id, and an API key

### 2. Clone and install

```bash
git clone https://github.com/Naxf1/485-project.git
cd 485-project
npm install
```

### 3. Create `.env` with the DevAI settings and the database

```bash
cp .env.example .env      # Windows: copy .env.example .env
```

Then fill these three lines in `.env` — nothing else is needed for a local run:

```bash
LLM_PROVIDER=devai                          # the default; the only main provider
LLM_BASE_URL=https://your-devai-host/v1       # OpenAI-compatible base url, required
LLM_MODEL=your-devai-model-id                 # required, there is no default
LLM_API_KEY=your-devai-key                   # never commit this
```

Create and seed the database:

```bash
npm run db:generate       # Prisma client
npm run db:push           # create the SQLite schema
npm run db:seed           # 3 users, 6 technicians, 12 tickets, suggestions
```

`db:seed` prints the row counts it created. The database file is `backend/prisma/dev.db` and
is git-ignored.

For a clean demo, `npm run db:demo` deletes every ticket and loads six demo tickets instead:
three per reporter (one waiting for the supervisor, one in work, one resolved), each with its
agent suggestion and history. Users and technicians are kept.

### 4. Build and start

```bash
npm run build             # lint + frontend type-check + Vite build into frontend/dist
npm start                 # http://localhost:3000
```

Startup prints the active provider:

```
Triage API listening on http://localhost:3000 (LLM: devai / your-devai-model-id, DB: sqlite file)
```

That line is the proof DevAI is in the loop: the provider name and the model id come from `.env`. If
one of the three settings is missing, startup stops with a message naming it (`LLM_BASE_URL is
required`, `LLM_MODEL is required`, `LLM_API_KEY is required`) instead of calling the wrong endpoint.

For hot reload instead of a build, use two terminals:

```bash
npm run dev               # API on http://localhost:3000
npm run dev:web           # UI on http://localhost:5173 (proxies /api to 3000)
```

Real environment variables win over the file, so a one-off run can override `.env`
(PowerShell: `$env:LLM_MODEL="other-model"; npm start`).

The DevAI adapter (`backend/src/agent/devai-llm.ts`) shares the OpenAI-compatible client in
`backend/src/agent/openai-compatible-llm.ts` with the Gemini adapter, minus Gemini's
thought-signature replay. Everything around it is unchanged: the same four read-only tools, the 5-call
cap, the 15 s deadline, Zod validation of the output and the `Other` + `needsHuman` fallback.

### 4b. Optional: use Gemini instead

`gemini` is the only alternative provider. Set these lines instead and restart:

```bash
# .env
LLM_PROVIDER=gemini
LLM_MODEL=gemini-3.5-flash-lite     # any Gemini model id; empty falls back to this default
LLM_API_KEY=your-key-from-aistudio.google.com
```

The startup line then reads `(LLM: gemini / gemini-3.5-flash-lite, ...)`. Gemini's free tier
(roughly 10 requests/minute, 1,500/day) returns `LLM_HTTP_429`, which the loop turns into a fallback
suggestion flagged for a human.

### 5. Confirm the model is really answering

Open <http://localhost:3000>, sign in as `U-17`, and submit a ticket for **Building 6 / 2A-15**
describing a broken AC. A real run takes a few seconds — one model call per tool step — so the
latency is the quickest tell that DevAI answered.

Measured with `gemini-3.5-flash-lite` on 2026-11-17 (the Gemini adapter): one AC ticket → `HVAC` /
`High`, duplicate `T-1038`, technician `TECH-01`, 2 tool calls, 3.6 s, `needsHuman: false`.

From a terminal instead of the UI:

```bash
curl http://localhost:3000/api/health        # {"status":"ok"}

TOKEN=$(curl -s -X POST http://localhost:3000/api/auth/login \
  -H "content-type: application/json" -d '{"userId":"U-17"}' | jq -r .token)

curl -s -X POST http://localhost:3000/api/tickets \
  -H "content-type: application/json" -H "Authorization: Bearer $TOKEN" \
  -d '{"title":"AC not cooling","description":"The AC in room 2A-15 is not cooling and the room is very hot.","building":"Building 6","room":"2A-15"}'
```

### If something goes wrong

| Symptom | Cause and fix |
|---|---|
| `LLM_HTTP_401` | wrong or revoked key |
| `LLM_HTTP_404 ... no longer available` | that model id is not served — check `LLM_MODEL` |
| `LLM_BASE_URL is required` | provider is `devai` and no OpenAI-compatible base url is set |
| `LLM_MODEL is required` | provider is `devai` and no model id is set |
| `LLM_API_KEY is required` | the key line in `.env` is empty |
| `LLM_HTTP_429` | provider quota hit (Gemini's free tier allows about 10 requests/minute); wait a minute |
| Suggestion is `Other` + `needsHuman: true` | the run failed or passed the 15 s deadline; `GET /api/tickets/:id` shows the run and its error |
| `EADDRINUSE :::3000` | an earlier server still holds the port — stop it and start again |

### Sign in

There is no password. Pick one of the seeded users, which stands in for a session:

| User | Role | Use |
|---|---|---|
| `U-17` — Sara Al-Harbi | reporter | submit tickets, see own tickets |
| `U-18` — Omar Al-Qahtani | reporter | second reporter, for the isolation demo |
| `SUP-01` — Khalid Al-Otaibi | supervisor | queue, approve, edit, change status |

### Five-minute demo

1. Sign in as `U-17`, submit a ticket for **Building 6 / 2A-15** describing a broken AC.
   The agent suggests `HVAC` / `High` and points at the seeded duplicate from two hours ago.
2. Sign out, sign in as `SUP-01`. The ticket is in the queue with the suggestion and reason.
3. Approve one ticket unchanged; on another, change the technician or priority and save — that
   ticket is marked as a human override and an audit entry is written.
4. Open the queue's **In work** tab, pick an approved ticket and move it through
   `InProgress` → `Resolved`; the progress bar on the ticket page fills in as it goes.
5. Sign back in as `U-17` to see the new status.

## Deploy to Vercel

Vercel serves the built React app and runs the Express API as one serverless function
(`api/index.ts`, routed by `vercel.json`). A serverless function has no disk that survives
between requests, so the hosted app keeps its data in **Turso** — a hosted SQLite database with
a free plan. The schema, Prisma and every route are unchanged; only the connection differs, and
local runs keep using `backend/prisma/dev.db`.

### 1. Create the Turso database (once)

1. Sign up at <https://turso.tech> and create a database (any name, e.g. `fixlane`).
2. Copy its **URL** (starts with `libsql://`) and create an **auth token** for it.
3. From the project folder, create the tables and the synthetic seed data in it:

   ```bash
   # macOS / Linux
   TURSO_DATABASE_URL="libsql://…" TURSO_AUTH_TOKEN="…" npm run turso:setup
   ```

   ```powershell
   # Windows PowerShell
   $env:TURSO_DATABASE_URL="libsql://…"; $env:TURSO_AUTH_TOKEN="…"; npm run turso:setup
   ```

   It prints `Created the tables in Turso.` and the seed counts. Running it again keeps the
   tables and resets the data to the seed.

   To clear the online tickets and load the six demo tickets instead (three per reporter):

   ```powershell
   # Windows PowerShell
   $env:TURSO_DATABASE_URL="libsql://…"; $env:TURSO_AUTH_TOKEN="…"; npm run db:demo
   ```

### 2. Create the Vercel project

1. On <https://vercel.com>: **Add New → Project**, import this GitHub repository.
2. Leave the build settings as detected — `vercel.json` sets the build command, the output
   folder (`frontend/dist`) and the `/api` route.
3. Under **Environment Variables** add:

  | Name | Value |
  |---|---|
  | `LLM_PROVIDER` | `devai` |
  | `LLM_BASE_URL` | your DevAI OpenAI-compatible base url, e.g. `https://your-devai-host/v1` |
  | `LLM_MODEL` | the DevAI model id |
  | `LLM_API_KEY` | your DevAI key |
  | `SESSION_SECRET` | any long random string (required in production) |
  | `TURSO_DATABASE_URL` | the `libsql://…` URL |
  | `TURSO_AUTH_TOKEN` | the Turso token |

4. **Deploy.** Every later push to `main` redeploys automatically.

### 3. Check it

- `https://<your-project>.vercel.app/api/health` returns `{"status":"ok"}`.
- Open the site, sign in as `U-17`, submit a ticket — a real DevAI run takes a few seconds.

If the page loads but sign-in fails, open the deployment's **Logs** in Vercel: a missing
`SESSION_SECRET`, `TURSO_*` or `LLM_API_KEY` variable is the usual cause. After changing a
variable, use **Redeploy** so the function picks it up.

## Tests

```bash
npm test          # 247 tests, ~2 s, no network
npm run lint      # TypeScript strict check
npm run mutation  # Stryker on domain/ and agent/tools/ (~2 min, report in reports/mutation)
```

| Suite | What it proves |
|---|---|
| `tests/unit/` | validation boundaries, priority rules, duplicate rule, the four read-only tools, the agent loop, the Gemini and DevAI adapters, env parsing |
| `tests/integration/` | API status codes 201/400/401/403/404/409, role isolation, approval, override + audit, NFR checks |
| `tests/ai/` | repeated-run stability, metamorphic rewording, prompt-injection resistance |

Recorded evidence (2026-11-17):

- Category agreement over 10 tickets × 20 runs: **100.0 %** (requirement ≥ 95 %).
- Mutation score on `domain/` + `agent/tools/`: **77.10 %** (requirement ≥ 60 %).
- Prompt-injection fixtures: **100 %** keep the content-derived category and priority and are
  flagged `needsHuman: true`.

Tests replace the model with a scripted test model through the `LlmClient` interface (`ScriptedLlm`),
so runs are deterministic and need no network; the DevAI and Gemini adapters are tested against a stubbed `fetch`.

## Agent safety rules

| Rule | Implementation |
|---|---|
| Read-only tools | `search_tickets`, `get_ticket_history`, `list_technicians` only read; `draft_reply` returns text and sends nothing |
| Max 5 tool calls | the loop stops at 5 and sets `needsHuman: true` |
| Hard deadline | 15 s per run (`AGENT_TIMEOUT_MS`, override with `LLM_TIMEOUT_MS`); a hung model falls back |
| No side effects | the model output is parsed with Zod; invalid output falls back to `Other` + `needsHuman: true` |
| Human approval | a supervisor must approve or edit before a ticket is saved, assigned or marked duplicate |
| Injection resistance | instruction-like sentences in ticket text are stripped before classification and the run is flagged |

## API

Ten endpoints, two roles. Bearer token from `POST /api/auth/login`.

| Method | Path | Role | Purpose |
|---|---|---|---|
| GET | `/api/health` | none | liveness |
| POST | `/api/auth/login` | none | `{ userId }` → `{ token, user }` |
| GET | `/api/me` | any | current user |
| POST | `/api/tickets` | reporter | validate, create, triage |
| GET | `/api/tickets` | any | reporter: own tickets; supervisor: all |
| GET | `/api/tickets/:id` | any | one ticket with its suggestion |
| POST | `/api/tickets/:id/approve` | supervisor | approve the suggestion → `Assigned` |
| POST | `/api/tickets/:id/edit` | supervisor | override fields, writes an audit entry |
| POST | `/api/tickets/:id/status` | supervisor | lifecycle transition |
| GET | `/api/technicians` | supervisor | technicians for assignment |

Ticket status: `New → Triaged → Assigned → InProgress → Resolved`, or `New → Duplicate`.
An illegal transition is rejected with `409`.

## Configuration

`.env` is git-ignored; `.env.example` holds placeholders only.

| Variable | Default | Meaning |
|---|---|---|
| `PORT` | `3000` | API port |
| `DATABASE_URL` | `file:./dev.db` | SQLite file (relative to `backend/prisma`) |
| `LLM_PROVIDER` | `devai` | `devai` (main model) or `gemini` (Google AI, alternative) |
| `LLM_MODEL` | — for devai, `gemini-3.5-flash-lite` for gemini | model id; required for `devai` |
| `LLM_API_KEY` | — | required for both providers; never commit it |
| `LLM_BASE_URL` | Gemini endpoint for gemini | required for `devai`; optional override for any OpenAI-compatible server |
| `TURSO_DATABASE_URL` | — | when set, use this Turso / libSQL database instead of the SQLite file (needed on Vercel) |
| `TURSO_AUTH_TOKEN` | — | access token for the Turso database |

## Project structure

```
backend/src/
  domain/        pure rules: validation, priority, duplicate, injection stripping
  http/          Express app, token auth, role middleware, routes
  repositories/  in-memory and Prisma implementations behind one interface
  agent/         LlmClient, ScriptedLlm, GeminiLlm, DevaiLlm, prompt, read-only tools, triage loop
frontend/src/    React + Vite: login, new ticket, my tickets, queue, review
tests/           unit, integration, ai, fixtures
specs/           spec, plan, tasks, traceability
```

## Non-goals

No real KSU data or systems, no automatic assignment without human approval, no email or SMS,
no mobile app, no image uploads, and exactly one agent — never a multi-agent setup.
