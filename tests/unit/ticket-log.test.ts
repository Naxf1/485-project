import { describe, expect, it } from 'vitest';
import { buildTicketLog, formatGap } from '../../frontend/src/ticketLog';
import type { AuditEntry, AgentRun, Suggestion, Ticket } from '../../frontend/src/api';

const now = Date.parse('2026-10-20T12:00:00.000Z');
const at = (hoursAgo: number): string => new Date(now - hoursAgo * 3_600_000).toISOString();

const ticket = (patch: Partial<Ticket> = {}): Ticket => ({
  id: 'T-1048',
  title: 'No cooling in 2A-05',
  description: 'The air conditioning is not cooling.',
  building: 'Building 2',
  room: '2A-05',
  reporterId: 'U-17',
  status: 'New',
  category: null,
  priority: null,
  assignedTo: null,
  duplicateOf: null,
  createdAt: at(11),
  approvedBy: null,
  approvedAt: null,
  humanOverride: false,
  ...patch,
});

const suggestion: Suggestion = {
  ticketId: 'T-1048',
  category: 'HVAC',
  priority: 'High',
  possibleDuplicateOf: null,
  suggestedTechnician: 'TECH-01',
  draftReply: 'Thanks.',
  reason: 'No cooling.',
  needsHuman: false,
};

const run: AgentRun = { createdAt: at(10.98) };

const step = (newValue: string, hoursAgo: number, oldValue = 'Assigned'): AuditEntry => ({
  ticketId: 'T-1048',
  actorId: 'SUP-01',
  action: newValue === 'Assigned' ? 'approve' : 'status',
  field: 'status',
  oldValue,
  newValue,
  at: at(hoursAgo),
});

describe('printed ticket log [FR-16]', () => {
  it('shows a fresh ticket waiting for the agent', () => {
    const log = buildTicketLog({
      ticket: ticket(),
      suggestion: null,
      runs: [],
      history: [],
      viewerId: 'U-17',
      now,
    });

    expect(log.lines.map((line) => [line.step, line.state])).toEqual([
      ['New', 'here'],
      ['Triaged', 'next'],
      ['Assigned', 'todo'],
      ['InProgress', 'todo'],
      ['Resolved', 'todo'],
    ]);
    expect(log.lines[0]?.note).toBe('Reported by you');
    expect(log.lines[1]?.note).toBe('Waiting for the agent');
    expect(log.position).toBe('1 of 5 stations');
  });

  it('counts the agent run as Triaged even while the status still says New', () => {
    const log = buildTicketLog({
      ticket: ticket(),
      suggestion,
      runs: [run],
      history: [],
      viewerId: 'SUP-01',
      now,
    });

    expect(log.lines[1]).toMatchObject({
      state: 'here',
      at: run.createdAt,
      note: 'Agent suggested HVAC · High',
    });
    expect(log.lines[0]?.note).toBe('Reported by U-17');
    expect(log.lines[2]).toMatchObject({ state: 'next', note: 'Waiting for a supervisor' });
  });

  it('logs approval, work and time between stations for a ticket in progress', () => {
    const log = buildTicketLog({
      ticket: ticket({
        status: 'InProgress',
        category: 'HVAC',
        priority: 'High',
        assignedTo: 'TECH-01',
        approvedBy: 'SUP-01',
        approvedAt: at(10),
      }),
      suggestion,
      runs: [run],
      history: [step('Assigned', 10, 'New'), step('InProgress', 6)],
      viewerId: 'SUP-01',
      now,
      name: (id) => (id === 'TECH-01' ? 'Ahmed Saleh' : id),
    });

    expect(log.lines.map((line) => line.state)).toEqual(['done', 'done', 'done', 'here', 'next']);
    expect(log.lines[2]?.note).toBe('Approved by SUP-01 → Ahmed Saleh');
    expect(log.lines[3]?.note).toBe('Ahmed Saleh started work · 6 h so far');
    expect(log.lines[3]?.gap).toBe('+ 4 h');
    expect(log.lines[2]?.gap).toBe('+ 59 min');
    expect(log.lines[4]?.note).toBe('Waiting for the technician');
    expect(log.position).toBe('4 of 5 stations');
  });

  it('marks every station done once resolved', () => {
    const log = buildTicketLog({
      ticket: ticket({
        status: 'Resolved',
        assignedTo: 'TECH-01',
        approvedBy: 'SUP-01',
        approvedAt: at(10),
        humanOverride: true,
      }),
      suggestion,
      runs: [run],
      history: [
        step('Assigned', 10, 'New'),
        step('InProgress', 6),
        step('Resolved', 2, 'InProgress'),
      ],
      viewerId: 'U-17',
      now,
    });

    expect(log.lines.every((line) => line.state === 'done')).toBe(true);
    expect(log.lines[2]?.note).toBe('Edited and approved by SUP-01 → TECH-01');
    expect(log.lines[4]).toMatchObject({ at: at(2), note: 'Marked resolved by SUP-01' });
    expect(log.position).toBe('Resolved · all 5 stations');
  });

  it('ends the log at the duplicate decision', () => {
    const log = buildTicketLog({
      ticket: ticket({
        status: 'Duplicate',
        duplicateOf: 'T-1040',
        approvedBy: 'SUP-01',
        approvedAt: at(9),
      }),
      suggestion,
      runs: [run],
      history: [step('Duplicate', 9, 'New')],
      viewerId: 'SUP-01',
      now,
    });

    expect(log.lines.map((line) => line.step)).toEqual(['New', 'Triaged', 'Duplicate']);
    expect(log.lines[2]).toMatchObject({ state: 'done', note: 'Closed as a duplicate of T-1040' });
    expect(log.position).toBe('Closed as a duplicate');
  });
});

describe('gap between stations', () => {
  it('rounds to minutes, hours and days', () => {
    expect(formatGap(20_000)).toBe('+ under 1 min');
    expect(formatGap(52 * 60_000)).toBe('+ 52 min');
    expect(formatGap(4 * 3_600_000 + 10 * 60_000)).toBe('+ 4 h');
    expect(formatGap(50 * 3_600_000)).toBe('+ 2 d');
  });
});
