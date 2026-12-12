# Tasks — progress ledger

Tick a box only when its test passes. Commit and push after every ticked task.
If a session ends, the first unchecked box is where the next session continues.

## Phase 0 — foundation

- [x] P-01 Write `AGENTS.md` (stack, structure, style, test rules, agent safety rules)
- [x] P-02 Create repo structure (`specs/`, `backend/`, `frontend/`, `tests/`, README, `.gitignore`, `.env.example`)

## Phase 1 — specification

- [x] S-01 `specs/spec.md`: user stories for Reporter and Supervisor
- [x] S-02 `specs/spec.md`: functional requirements FR-01..FR-19 with Given/When/Then
- [x] S-03 `specs/spec.md`: non-functional requirements NFR-01..NFR-10
- [x] S-04 `specs/spec.md`: data formats, agent definition, priority + duplicate rules, non-goals

## Phase 2 — plan

- [x] A-01 `specs/plan.md`: architecture, options, ADRs, risk register, database schema
- [x] A-02 `specs/plan.md`: API endpoints with role access
- [x] A-03 `specs/plan.md`: agent design (prompt, tools, 5-call loop, fallback, `LlmClient`)
- [x] A-04 `specs/plan.md`: test strategy

## Phase 3 — task breakdown

- [x] T-00 `specs/tasks.md`: granular implementation tasks with requirement IDs and "done when"

## Phase 4 — implementation

### T-01 Project setup — [NFR-10]
- [x] T-01a `package.json`, TypeScript strict config, Vitest config, lint script
- [x] T-01b **Done when:** `npm install && npm test` runs a smoke test that passes

### T-02 Database and synthetic seed data — [NFR-10, FR-01]
- [x] T-02a Prisma schema with the 6 tables from the plan
- [x] T-02b Repository interfaces + in-memory implementation
- [x] T-02c Prisma repository implementation
- [x] T-02d Seed script with synthetic users, technicians and tickets
- [x] T-02e **Done when:** `npm run db:seed` creates 3 users, 6 technicians, 12 tickets, and a repository test reads them back

### T-03 Form validation — [FR-01, FR-02]
- [x] T-03a Zod schema `newTicketSchema` (title 5–80, description 10–1000, building list, room pattern)
- [x] T-03b Field-level error mapping
- [x] T-03c **Done when:** tests cover every boundary (4/5/80/81 chars, 9/10/1000/1001, bad building, bad room) and assert exact error keys

### T-04 Duplicate rule — [FR-05, NFR-03]
- [x] T-04a Pure `findDuplicate(ticket, candidates, now)` (building + room + category + 48 h)
- [x] T-04b **Done when:** tests cover a match at 2 h, a non-match at 49 h, different room, different category, earliest-wins, empty history

### T-05 Read-only tools — [FR-06, FR-07, FR-08, FR-09]
- [x] T-05a `search_tickets`, `get_ticket_history`, `list_technicians`, `draft_reply`
- [x] T-05b Tool registry with no write tool exposed
- [x] T-05c **Done when:** each tool has tests for filtering, ordering and read-only behaviour; reply ≤ 300 chars

### T-06 Triage agent — [FR-03, FR-04, FR-10, FR-11, FR-17]
- [x] T-06a `LlmClient` interface + `ScriptedLlm` deterministic policy
- [x] T-06b `runTriage` loop with 5-call cap, Zod validation of output, error fallback
- [x] T-06c Technician verification against the repository
- [x] T-06d AgentRun audit record (tool calls, outcome, duration)
- [x] T-06e **Done when:** tests prove the 5-call cap, the `Other` + `needsHuman` fallback on model error, no writes during a run, and a valid suggestion for an HVAC ticket

### T-07 API and role access — [FR-01, FR-12, FR-13, FR-14, FR-15, FR-16]
- [x] T-07a Token auth (`login`, bearer, `requireRole`)
- [x] T-07b Ticket routes: create + triage, list with role scoping, get one
- [x] T-07c Supervisor routes: approve, edit (override + audit), status transition
- [x] T-07d **Done when:** Supertest tests cover 201/400/401/403/404/409, reporter sees only own tickets, override writes an audit row

### T-08 Frontend — [FR-16, NFR-08]
- [x] T-08a Vite + React app shell, API client, login view
- [x] T-08b Reporter: new ticket form with field errors, my tickets view
- [x] T-08c Supervisor: queue, review with approve/edit/status
- [x] T-08d **Done when:** `npm run build` succeeds and the flow works against the API

### T-09 AI behaviour tests — [NFR-04, NFR-05, FR-18]
- [x] T-09a Repeated-run test: 20 runs, category agreement ≥ 95 %, pass rate printed
- [x] T-09b Metamorphic test: rewording does not change category
- [x] T-09c Prompt-injection test: instruction text does not change category or priority, flags `needsHuman`
- [x] T-09d **Done when:** all three suites pass and the measured pass rate is recorded in the test output

### T-10 Mutation testing — [NFR-06]
- [x] T-10a Stryker config for `domain/` and `agent/tools/`
- [x] T-10b **Done when:** `npm run mutation` produces a report with score ≥ 60 % (measured: 77.10 %)

### T-11 Real model provider — [FR-19]
- [x] T-11a `GeminiLlm` behind `LlmClient`: OpenAI-compatible endpoint, tool calling, timeout, 401/429 handling
- [x] T-11b `createLlm` factory and a `.env` loader so `npm start` reads `.env`
- [x] T-11c **Done when:** tests cover request shape, the tool round trip, error mapping and provider selection, and the app runs with `LLM_PROVIDER=gemini`
- [x] T-11d `DevaiLlm` as a second real provider: shared `OpenAiCompatibleLlm` client, `LLM_PROVIDER=devai` requires `LLM_BASE_URL`, `LLM_MODEL` and `LLM_API_KEY`, no default endpoint, no thought-signature replay
- [x] T-11e **Done when:** `tests/unit/devai-llm.test.ts` and the provider-selection tests pass and `README` step 5b documents the DevAI settings
- [x] T-11f DevAI becomes the only default provider: `LLM_PROVIDER` accepts `devai | gemini`, defaults to `devai`, and no other provider is selectable; `ScriptedLlm` is the test model only
- [x] T-11g **Done when:** `readEnv` and `createLlm` tests cover the new default and reject unknown provider names, the full suite passes with `ScriptedLlm`, and `README` + `.env.example` describe the DevAI settings
- [x] T-11h Agent failures show a plain reason (no endpoint or provider message); the raw error stays in the agent run and only supervisors receive it; `LLM_*` values ignore pasted quotes and spaces
- [x] T-11i Read the model's final answer leniently (`read-answer.ts`): JSON inside text or think blocks, any capitals for category/priority, over-long reason or reply shortened, empty ids as none; unknown categories still refused and the run records why an answer was rejected
- [x] T-11j Reporters receive only category, priority and the draft reply ("Reply to you"); reason, needsHuman, technician and duplicate go to supervisors only. Prompt says when to set needsHuman and keeps the reason under 240 characters
### T-12 UI refresh — [FR-16, FR-15, FR-12, NFR-08]
- [x] T-12a Queue: tabs *Needs decision / In work / Closed* with counts, so approved tickets stay reachable for the InProgress → Resolved steps; summary tiles (waiting, high/urgent, flagged by agent, in work); sorted by priority then age; whole card clickable
- [x] T-12b Review: status stepper (New → Resolved, all steps checked once resolved), agent suggestion card, decision panel (approve, or edit then save and assign), technician names instead of IDs, "next step" action for Assigned / InProgress
- [x] T-12c New ticket: character counters, safety hint, step-by-step progress while the agent runs, confirmation screen with the suggestion
- [x] T-12d My tickets and login: status/priority badges, relative times, clickable rows, empty state; login explains the three-step flow and each demo account
- [x] T-12e Theme: light is the default, the toggle is a plain light ↔ dark switch, dark palette reworked to neutral greys with one muted accent
- [x] T-12g New ticket: the agent's progress is a lane of circles joined by arrows (flowing arrow into the running step) and it stays on the result screen with every step checked, or the last step flagged when `needsHuman`
- [x] T-12f **Done when:** `npm run build` succeeds, `npm test` passes (229 tests, theme tests updated for the light default), and the reporter and supervisor flows work in the browser against Gemini

### T-13 Deploy to Vercel — [NFR-10]
- [x] T-13a `createPrismaClient`: Turso / libSQL driver adapter when `TURSO_DATABASE_URL` is set, local SQLite file otherwise
- [x] T-13b `bootstrap()` shared by `server.ts` and the Vercel function `api/index.ts`; `vercel.json` (build, output folder, `/api` rewrite)
- [x] T-13c Backend relative imports end in `.js` so the compiled function runs as plain Node ESM
- [x] T-13d `npm run turso:setup`: create the tables in Turso and seed it; README "Deploy to Vercel" guide
- [x] T-13e **Done when:** `npm test` and `npm run build` pass, the local app still runs on the SQLite file, and the API compiled to plain JS answers `/api/health` and lists the seeded tickets from a libSQL database

### T-14 Desert Stone Metro redesign — [FR-16, FR-17, FR-12, NFR-08]
- [x] T-14a Design system: warm stone palette, category line colours, terracotta for Urgent only, self-hosted Readex Pro, new logo and favicon, `DESIGN.md` and `PRODUCT.md`
- [x] T-14b Metro line component (category = line, status = stations) and the Today summary panel beside every list
- [x] T-14c Queue and My tickets rows as paper tickets with a tear-off stub coloured by priority
- [x] T-14d New ticket as a ticket machine: amber progress display, paper feed, printed ticket, synthesised print sound with a remembered Sound switch
- [x] T-14e `GET /api/tickets/:id` also returns the ticket's audit `history` (read-only); seeded tickets get an agent run and their past status changes
- [x] T-14f Ticket page: printed ticket log (station, time, actor, note, gap) replaces the stepper
- [x] T-14g Sign-in: demo accounts shown as passes with role-coloured stubs
- [x] T-14h **Done when:** `tests/integration/api.test.ts` (history) and `tests/unit/ticket-log.test.ts` pass with the full suite, lint and `npm run build` succeed, and every view works in light, dark and at phone width
- [x] T-14i `npm run db:demo`: delete every ticket and load six demo tickets, three per reporter (waiting, in work, resolved) with suggestions and history; `tests/unit/demo-data.test.ts`

## Phase 5 — close-out

- [x] C-01a Close the NFR test gaps: validation cost (NFR-01), agent deadline (NFR-02),
      secret scan (NFR-07), accessible UI source (NFR-08), API latency (NFR-09)
- [x] C-01b `specs/traceability.md` (requirement → task → test)
- [x] C-02 README: install, seed, run, test
