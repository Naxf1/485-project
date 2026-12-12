# Prompts

## Prompt 1

```text
Hi DevAI, I need your help building my project for my SWE 485 course at KSU.

**GitHub repo:** https://github.com/Naxf1/485-project
Work inside this repo. If it already has files, check them first and build on
them instead of starting over. Push to GitHub after every commit.

I've attached 2 files:
1. **Project brief** – the official requirements from the course.
2. **PROJECT_IDEA.md** – our project (Campus Maintenance Ticket Triage Agent).
   This is the source of truth for WHAT to build.

**Important:** the model times out if the task is too long, partition it to smaller
tasks and commit changes step by step and not in the end.

Read both files fully before starting. We will build this using
**Spec-Driven Development**: spec → plan → tasks → implement.

## How to work
- Work on your own from start to finish. Don't stop for approval between steps.
- **Only stop and ask me** when:
  - something is unclear, missing, or conflicts between the brief and the idea
  - you need something from me (e.g. an API key, repo access, a choice only I can make)
  - you want to change something that differs from the spec
  Group your questions into one short list, then wait for my answer.
- Keep each step small: only a few files, finished quickly.
- **Commit and push after every step**, not at the end. Use clear messages, e.g.
  `spec: add functional requirements`, `feat(T-07): duplicate rule [FR-05]`.
- Keep progress in `specs/tasks.md` (checkboxes). Before each step, read it to
  see what's done. After each step, tick the box, commit and push. If you time out,
  this file tells the next session where to continue.
- Use only `AGENTS.md` for project rules.
- Never build anything in the "Non-Goals" section. Use synthetic data only.
- Never commit secrets (API keys go in `.env`, which must be in `.gitignore`;
  add a `.env.example` instead).

## Steps (commit + push after each one)
1. Create `AGENTS.md` with the project rules: tech stack, folder structure,
   coding style, test rules, and agent safety rules (read-only tools,
   max 5 tool calls, human approval before saving).
2. Set up a clean repo structure (`specs/`, `backend/`, `frontend/`, `tests/`,
   README, `.gitignore`, `.env.example`).
3. Write the spec (`specs/spec.md`): requirements with IDs (FR-xx / NFR-xx),
   user stories for the 2 roles, Given/When/Then acceptance criteria, data
   formats, agent definition, priority + duplicate rules, non-goals.
4. Write the plan (`specs/plan.md`): architecture, database schema, API endpoints
   with role access, agent design (prompt, tools, 5-call loop, error fallback),
   LLM behind an interface so tests can use a scripted test model, test strategy.
   Suggested stack: TypeScript + Node.js, Express, React + Vite, SQLite + Prisma,
   Zod, Vitest, Stryker.
5. Write the tasks (`specs/tasks.md`): small tasks, each linked to a requirement
   ID with a clear "done when" test.
6. Implement the tasks one by one: write the test, then the code, run the tests,
   tick the box, commit, push. Order: setup → database + seed data → validation →
   duplicate rule → tools → agent → API + roles → frontend → AI tests
   (repeated-run, metamorphic, prompt-injection) → mutation testing.
7. Write `specs/traceability.md` (Requirement → Task → Test) and a README
   (install, seed, run, test). Commit and push.

At the end, give me a short summary: what's done, test results, and anything
I should check.

Start with step 1 now.
```

## Prompt 2

```text
Hi DevAI, continue my SWE 485 project in https://github.com/Naxf1/485-project.
This is a new chat, so you have no memory of earlier work. Everything you need is in the repo.

1. First, check for unsaved or unpushed work from the last chat:
   - Run `git status` to find uncommitted changes. If there are any, review them,
     finish or fix them, then commit and push.
   - Run `git log origin/main..HEAD --oneline` to find commits that weren't pushed.
     If there are any, push them.
   Then run `git pull`.
2. Run `git log --oneline -10` to see the latest work.
3. Read `AGENTS.md` (rules), then `specs/tasks.md` (progress).
   Read `specs/spec.md` and `specs/plan.md` only for the parts you need for the current task.
4. Check that the last ticked task is really finished and its tests pass.
   If it's half-done, finish it first.
5. Continue from the first unchecked task, step by step.

Rules:
- The model times out if the task is too long, so partition it into smaller tasks
  and commit + push after each step, not at the end.
- Tick the box in `specs/tasks.md` after each task, then commit and push.
- Follow the spec. Don't redo finished work.
- Never commit secrets (API keys stay in `.env`).
- Only stop if something is unclear or needs my input.
```

## Prompt 3

```text
Project: Fixlane (campus maintenance ticket triage app, TypeScript/Node, web frontend).
Two fixes are needed in the top navigation bar. Please make both changes, keep the current style
(teal primary color, light background, rounded pills), and don't change any other behavior.

## 1. Make the "Fixlane" brand clickable
Right now, clicking "Fixlane" (top left) does nothing.
- Wrap the logo and the "Fixlane" text in one link that goes to the home page for the current user's role:
  - reporter   → "New ticket" page
  - supervisor → "Queue" page
  - not logged in → login page
- Use the router's Link/navigation component, not a full page reload.
- Show cursor: pointer, give a small hover effect (slight opacity or underline-free color change),
  and show a visible focus outline for keyboard users.
- Add aria-label="Fixlane home".
- The brand should not look like an active nav tab (no highlighted pill background).

## 2. Create a logo and place it before "Fixlane"
Replace the small teal square/dot currently left of "Fixlane" with a real logo.
- Make it an inline SVG component (e.g. `FixlaneLogo.tsx`) so it scales cleanly and needs no image file.
- Design idea: a rounded-square badge in the app's teal (match the existing primary button color),
  with a simple white wrench whose handle turns into a curved road/lane line.
  Keep it simple and flat: 2 colors max, no gradients, no text inside the icon.
- Size: about 28×28px in the navbar, vertically centered with the "Fixlane" text, with ~8px gap.
- Accept `size` and `className` props so it can be reused.
- Add `role="img"` and `<title>Fixlane</title>` inside the SVG for accessibility.
- Also export the same SVG as `public/favicon.svg` and link it in the HTML head so the browser tab shows the logo.

## Done when
- Clicking the logo or "Fixlane" as Sara (reporter) opens New ticket; as Khalid (supervisor) opens Queue.
- The logo appears before "Fixlane" on every page (reporter and supervisor views) and looks sharp at any zoom.
- Add a small test that checks the brand link points to the correct route for each role.

## 3. Add a dark theme
- Add a theme toggle button in the top navbar, just to the left of "Sign out". Use a sun icon in dark
  mode and a moon icon in light mode, and give it aria-label="Toggle dark mode".
- Three options: Light, Dark, System (follow the OS setting via `prefers-color-scheme`).
  Use System by default.
- Save the user's choice in localStorage (wrapped in try/catch) so it stays after a page reload.
- To avoid a white flash, apply the theme before the page renders (a small inline script in the HTML head
  that sets `data-theme="dark"` on <html>).
- Set up all colors as CSS variables (background, card, text, muted text, border, primary, input,
  badge colors) and switch them with `[data-theme="dark"]`. Don't hard-code any colors in components.
- Dark palette suggestion:
  - page background #121615, cards #1B2120, borders #2A3230
  - main text #E6ECEA, muted text #9AA6A3
  - primary teal: a slightly brighter version of the current teal so it stays readable
- Check that everything stays readable in dark mode: status badges (New, Triaged, Assigned, InProgress,
  Resolved), priority badges (Low, Medium, High, Urgent), tables, form inputs, dropdowns, placeholders,
  focus outlines, and the "Approve suggestion" and "Save changes" buttons.
- Text must meet WCAG AA contrast (4.5:1).
- The logo must look good in both themes. Keep the teal badge with the white wrench, and in dark mode
  add a subtle border if the badge blends into the background.

## Done when (theme)
- The toggle switches themes instantly on every page for both reporter and supervisor.
- The choice survives a page refresh, and there is no white flash on load.
- Add a test that checks the toggle sets `data-theme` and saves the choice.
```

## Prompt 4

```text
Project: Fixlane (campus maintenance ticket triage app, TypeScript/Node, React + Vite frontend).
Review the current UI and improve its usability and visual quality for both roles. Keep the
existing teal brand, the 5 views and the 10 API endpoints, and don't change backend behavior.
Run the app locally so I can review it, and do not commit or push until I approve.

## 1. Supervisor queue
- Group tickets into tabs with counts: "Needs decision" (New, Triaged), "In work"
  (Assigned, InProgress) and "Closed" (Resolved, Duplicate). Approved tickets must stay
  reachable so the supervisor can move them to InProgress and Resolved.
- Add summary tiles above the list: waiting for a decision, high or urgent, flagged by the
  agent (needsHuman), and in work.
- Sort by priority (Urgent first), then by newest. Make the whole ticket card clickable.

## 2. Ticket review page
- Add a status stepper New → Triaged → Assigned → In progress → Resolved. When the ticket is
  Resolved, every step including the last one must show as completed.
- Show the agent's suggestion in its own card: category, priority, technician, possible
  duplicate, reason and draft reply, with a "Needs human review" or "Confident" badge.
- Put the decision in a side panel: "Approve suggestion" as the primary action, and
  "Edit before approving" that opens the edit form ("Save and assign" / "Cancel").
- Show technician names instead of IDs, and a clear next-step action for Assigned and
  InProgress tickets.

## 3. New ticket form
- Add character counters for title and description, and a hint asking reporters to mention
  safety risks.
- While the agent is running (3–10 s with Gemini), show the progress as a pipeline lane:
  small circles joined by arrows — Ticket received → Reading description → Checking room
  history → Finding a technician → Suggestion ready. Completed steps show a check mark, the
  current step pulses, and the arrow leading into it animates.
- Keep the pipeline visible on the result screen after the agent finishes, with every step
  completed; if the agent flagged the ticket (needsHuman), mark the last step as a warning.
- Then show a confirmation and the suggestion card, with "View ticket", "Report another
  problem" and "My tickets" actions.

## 4. My tickets and sign-in
- My tickets: status, category and priority badges, relative times ("3 h ago") with the full
  date on hover, clickable rows, and an empty state that links to the form.
- Sign-in: a short explanation of the reporter → agent → supervisor flow and a one-line
  description of each demo account.

## 5. Theme
- Make the light theme the default when no preference is saved.
- Replace the three-way toggle with a simple light ↔ dark switch.
- Redesign the dark palette so it does not look generic or AI-generated: neutral warm greys
  instead of tinted backgrounds, one muted accent, no glow, gradients or heavy shadows, and
  colour reserved for status and priority.

## Done when
- Both roles' flows work in the browser against Gemini, in light and dark themes and at
  phone width.
- Every control remains keyboard reachable and labelled, and text meets WCAG AA contrast.
- `npm run build` succeeds and `npm test` passes; update the theme unit tests for the new
  light default.
- Record the work as task T-12 in `specs/tasks.md` and update `specs/traceability.md`,
  `specs/plan.md` (section 5) and the README demo steps.
- After my approval, commit with the task and requirement IDs in the message and push to main.
```

Result: task T-12 in `specs/tasks.md`. This updates Prompt 3, section 3: the theme now
defaults to **Light**, and the toggle is a plain light ↔ dark switch labelled "Switch to dark
theme" / "Switch to light theme" (the *System* option was removed).

## Prompt 5

```text
Project: Fixlane (campus maintenance ticket triage app, TypeScript/Node, React + Vite frontend).
Redesign the frontend with a stronger, original visual identity. Keep the name "Fixlane", the
tagline, the light/dark switch, the demo accounts, every view and every API rule.
Show me a picture of each design idea before writing code, and do not commit or push until I approve.

## 1. Visual identity
- Theme: "Desert Stone Metro". Every ticket travels a metro line: its category is the line colour
  and its status (New → Triaged → Assigned → In progress → Resolved) is the row of stations.
- Warm stone background, muted earth colours for the category lines, terracotta only for Urgent.
- Self-hosted Readex Pro font with tabular numbers; a new logo and favicon built from a line and a station.
- Keep a "Today" summary panel beside every list (waiting, high or urgent, flagged, in work).

## 2. Tickets shaped like real tickets
- Show every ticket in Queue and My tickets as a paper ticket: a body (title, place, time, agent
  note, metro line) and a tear-off stub with the ticket number, separated by a dashed tear line
  with round notches.
- Colour the stub with the ticket's priority: Urgent solid terracotta, High, Medium and Low in
  their soft badge colours.

## 3. Report a problem: the ticket machine
- Turn the form into a sand-stone ticket machine: the fields sit on its screen, the button reads
  "Print my ticket", and the finished ticket slides out of a slot in its priority colour.
- Show the agent's progress on the machine's own amber display: five lights that turn on one by
  one; the last only when the answer arrives. Paper starts feeding out of the slot meanwhile.
- Play a short printer sound (synthesised in the browser, no audio files) when the ticket prints,
  with a Sound on/off switch that is remembered.

## 4. Ticket page: the printed ticket log
- Replace the horizontal stepper with a receipt printed from a slot beside the ticket: one line
  per station on a vertical rail in the category colour, with the time, who acted, a short note
  ("Approved by SUP-01 → TECH-01") and the time between stations.
- Return the ticket's recorded decisions (audit history) from GET /api/tickets/:id, read-only.
- Give the seeded tickets a realistic past (an agent run and their status changes) so the demo
  shows full logs.

## 5. Sign-in page
- Show the three demo accounts as passes in the same ticket shape: "Pass · Reporter" stubs in
  green and a dark "Pass · Supervisor" stub.

## Done when
- Every page works in light and dark themes and at phone width, stays keyboard reachable and
  labelled, and respects reduced motion.
- Tests are written first for the history endpoint and the ticket log; `npm test` passes.
- Record the work as task T-14 in `specs/tasks.md`, update `specs/traceability.md`, and document
  the design system in `DESIGN.md`.
- After my approval, commit with the task and requirement IDs in the message and push to main.
```

Result: task T-14 in `specs/tasks.md`. The UI from Prompt 4 is replaced by the Desert Stone Metro
design; the ticket detail endpoint now also returns `history`.
