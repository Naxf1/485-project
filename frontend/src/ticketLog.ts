import type { AgentRun, AuditEntry, Suggestion, Ticket } from './api';
import { STATUS_STEPS } from './format';

export type LogState = 'done' | 'here' | 'next' | 'todo';

export interface LogLine {
  step: string;
  state: LogState;
  /** When the ticket reached this station, if known. */
  at: string | null;
  note: string;
  /** Time since the previous station, e.g. "+ 52 min". */
  gap: string | null;
}

export interface TicketLog {
  lines: LogLine[];
  position: string;
}

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;

export function formatGap(ms: number): string {
  if (ms < MINUTE) return '+ under 1 min';
  if (ms < HOUR) return `+ ${Math.round(ms / MINUTE)} min`;
  if (ms < 48 * HOUR) return `+ ${Math.round(ms / HOUR)} h`;
  return `+ ${Math.round(ms / (24 * HOUR))} d`;
}

const WAITING: Record<string, string> = {
  Triaged: 'Waiting for the agent',
  Assigned: 'Waiting for a supervisor',
  InProgress: 'Waiting for the technician to start',
  Resolved: 'Waiting for the technician',
};

/**
 * The ticket's journey as lines on a printed receipt: one line per station, with when it
 * happened, who did it, and how long it took since the previous station. Built from the
 * ticket, its agent runs and its recorded decisions; nothing here calls the API.
 */
export function buildTicketLog({
  ticket,
  suggestion,
  runs,
  history,
  viewerId,
  now,
  name = (id) => id,
}: {
  ticket: Ticket;
  suggestion: Suggestion | null;
  runs: AgentRun[];
  history: AuditEntry[];
  viewerId: string;
  now: number;
  name?: (id: string) => string;
}): TicketLog {
  const reachedAt = (status: string): AuditEntry | undefined =>
    history.find((entry) => entry.field === 'status' && entry.newValue === status);

  const triagedAt = runs[0]?.createdAt ?? null;
  const technician = ticket.assignedTo ? name(ticket.assignedTo) : 'no technician';
  const approval = reachedAt('Assigned');
  const approver = approval?.actorId ?? ticket.approvedBy ?? 'a supervisor';
  const started = reachedAt('InProgress');
  const resolved = reachedAt('Resolved');

  const facts: Record<string, { at: string | null; note: string }> = {
    New: {
      at: ticket.createdAt,
      note:
        ticket.reporterId === viewerId
          ? 'Reported by you'
          : `Reported by ${name(ticket.reporterId)}`,
    },
    Triaged: {
      at: triagedAt,
      note: suggestion
        ? `Agent suggested ${suggestion.category} · ${suggestion.priority}${
            suggestion.needsHuman ? ' · flagged for review' : ''
          }`
        : 'The agent read the ticket',
    },
    Assigned: {
      at: approval?.at ?? ticket.approvedAt,
      note: `${ticket.humanOverride ? 'Edited and approved' : 'Approved'} by ${approver} → ${technician}`,
    },
    InProgress: {
      at: started?.at ?? null,
      note: `${ticket.assignedTo ? technician : 'The technician'} started work`,
    },
    Resolved: {
      at: resolved?.at ?? null,
      note: `Marked resolved by ${resolved?.actorId ?? approver}`,
    },
  };

  const duplicate = ticket.status === 'Duplicate';
  const resolvedTicket = ticket.status === 'Resolved';
  const statusIndex = Math.max(
    0,
    STATUS_STEPS.indexOf(ticket.status as (typeof STATUS_STEPS)[number]),
  );
  // The agent answers before anyone changes the status, so a run means Triaged is reached.
  const current = Math.max(statusIndex, triagedAt || suggestion ? 1 : 0);

  const steps: string[] = duplicate ? ['New', 'Triaged', 'Duplicate'] : [...STATUS_STEPS];
  let previousAt: string | null = null;

  const lines = steps.map((step, index): LogLine => {
    if (step === 'Duplicate') {
      const closed = reachedAt('Duplicate');
      const line: LogLine = {
        step,
        state: 'done',
        at: closed?.at ?? ticket.approvedAt,
        note: `Closed as a duplicate${ticket.duplicateOf ? ` of ${ticket.duplicateOf}` : ''}`,
        gap: null,
      };
      if (line.at && previousAt) line.gap = formatGap(Date.parse(line.at) - Date.parse(previousAt));
      return line;
    }

    const reached = duplicate || resolvedTicket || index < current;
    const state: LogState = reached
      ? 'done'
      : index === current
        ? 'here'
        : index === current + 1
          ? 'next'
          : 'todo';
    const fact = facts[step] ?? { at: null, note: '' };

    if (state === 'next') return { step, state, at: null, note: WAITING[step] ?? '', gap: null };
    if (state === 'todo') return { step, state, at: null, note: '', gap: null };

    let note = fact.note;
    if (state === 'here' && step === 'InProgress' && fact.at) {
      note += ` · ${formatGap(now - Date.parse(fact.at)).replace('+ ', '')} so far`;
    }
    const gap =
      fact.at && previousAt ? formatGap(Date.parse(fact.at) - Date.parse(previousAt)) : null;
    if (fact.at) previousAt = fact.at;
    return { step, state, at: fact.at, note, gap };
  });

  const position = duplicate
    ? 'Closed as a duplicate'
    : resolvedTicket
      ? `Resolved · all ${STATUS_STEPS.length} stations`
      : `${current + 1} of ${STATUS_STEPS.length} stations`;

  return { lines, position };
}
