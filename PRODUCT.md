# Product

## Platform

web

## Users

Primary audience for this iteration: course instructors, graders and classmates watching a SWE 485 demo (King Saud University). They need to understand within seconds that an AI agent suggests and a human supervisor decides, then see it work end to end. The app still behaves like a real tool with two in-app roles:

- **Reporter** (student or staff): reports a broken thing on campus and follows its status.
- **Supervisor**: reviews the agent's suggestion per ticket, approves it or edits it, then moves work to in progress and resolved.

## Product Purpose

Fixlane is a campus maintenance ticket triage agent. A reporter submits a ticket; one AI triage agent reads it, uses read-only tools (recent tickets, room history, available technicians) and returns a suggestion: category, priority, possible duplicate, technician, draft reply and a short reason. Nothing is saved or assigned until a supervisor approves or edits it. Success for this iteration: a clear, credible demo of that loop.

## Positioning

The agent never writes. Every assignment is a human decision on top of a visible, explained suggestion, and human edits are recorded as overrides.

## Operating Context

Demo on a laptop/projector; supervisors on desktop, reporters often on phones. Runs locally with a deterministic fake model by default, or Gemini when configured. Ticket lifecycle: New → Triaged → Assigned → In progress → Resolved, or Duplicate.

## Capabilities and Constraints

- React 18 + Vite frontend (`frontend/`), Express + Prisma backend. Views: Login, New ticket, My tickets, Queue, Review.
- Categories, priorities (Urgent/High/Medium/Low), buildings come from the API module.
- Light and dark themes with a toggle must remain; `theme.ts` and `nav.ts` are unit tested.
- One-click demo account sign-in must remain (no passwords).
- The triage progress lane is indicative (the API answers in one response).

## Brand Commitments

- Name: **Fixlane** (keep). Logo mark may be redrawn.
- Tagline (keep verbatim): "An agent that suggests, a supervisor who decides."

## Evidence on Hand

All data is synthetic: 3 demo users (Sara Al-Harbi, Omar Al-Qahtani, Khalid Al-Otaibi), 6 technicians, 12 tickets in `backend/prisma/seed-data.ts`. No real KSU records, users, or metrics; do not invent any.

## Product Principles

1. The human decides; the interface makes that decision fast and explicit.
2. Show the agent's reasoning next to its suggestion, never a bare verdict.
3. Uncertainty is surfaced, not hidden (needs-human flags, no-suggestion states).
4. Honest about being synthetic demo data.
