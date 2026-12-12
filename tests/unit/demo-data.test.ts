import { describe, expect, it } from 'vitest';
import { buildDemoData } from '../../backend/prisma/demo-data';
import { buildSeedData } from '../../backend/prisma/seed-data';
import { BUILDINGS, ROOM_PATTERN } from '../../backend/src/lib/constants';
import { validateNewTicket } from '../../backend/src/domain/validation';

const now = new Date('2026-12-12T12:00:00.000Z');
const demo = buildDemoData(now);
const seed = buildSeedData(now);

describe('demo data: three tickets per reporter', () => {
  it('gives each reporter exactly three tickets', () => {
    const reporters = (seed.users ?? []).filter((user) => user.role === 'reporter');
    expect(reporters.map((user) => user.id).sort()).toEqual(['U-17', 'U-18']);
    for (const reporter of reporters) {
      expect(demo.tickets.filter((ticket) => ticket.reporterId === reporter.id)).toHaveLength(3);
    }
    expect(demo.tickets).toHaveLength(6);
  });

  it('shows each reporter one waiting, one in work and one resolved ticket', () => {
    for (const reporterId of ['U-17', 'U-18']) {
      const statuses = demo.tickets
        .filter((ticket) => ticket.reporterId === reporterId)
        .map((ticket) => ticket.status)
        .sort();
      expect(statuses).toEqual(
        reporterId === 'U-17'
          ? ['InProgress', 'Resolved', 'Triaged']
          : ['Assigned', 'Resolved', 'Triaged'],
      );
    }
  });

  it('uses unique ids and valid buildings, rooms, titles and descriptions', () => {
    expect(new Set(demo.tickets.map((ticket) => ticket.id)).size).toBe(6);
    for (const ticket of demo.tickets) {
      expect(BUILDINGS).toContain(ticket.building);
      expect(ticket.room).toMatch(ROOM_PATTERN);
      const check = validateNewTicket({
        title: ticket.title,
        description: ticket.description,
        building: ticket.building,
        room: ticket.room,
      });
      expect(check.ok).toBe(true);
    }
  });

  it('gives every ticket a confident agent suggestion with a short reason', () => {
    expect(demo.suggestions.map((s) => s.ticketId).sort()).toEqual(
      demo.tickets.map((t) => t.id).sort(),
    );
    for (const suggestion of demo.suggestions) {
      expect(suggestion.needsHuman).toBe(false);
      expect(suggestion.reason.length).toBeLessThanOrEqual(240);
      expect(suggestion.draftReply.length).toBeLessThanOrEqual(300);
    }
  });

  it('only suggests available technicians with the right skill', () => {
    const technicians = new Map((seed.technicians ?? []).map((tech) => [tech.id, tech]));
    for (const suggestion of demo.suggestions) {
      const tech = technicians.get(suggestion.suggestedTechnician ?? '');
      expect(tech?.available).toBe(true);
      expect(tech?.skills).toContain(suggestion.category);
    }
  });

  it('leaves waiting tickets undecided and gives decided ones their history', () => {
    for (const ticket of demo.tickets) {
      const entries = demo.audit.filter((entry) => entry.ticketId === ticket.id);
      if (ticket.status === 'Triaged') {
        expect(ticket.approvedBy).toBeNull();
        expect(ticket.assignedTo).toBeNull();
        expect(entries).toHaveLength(0);
      } else {
        expect(ticket.approvedBy).toBe('SUP-01');
        expect(entries.at(-1)?.newValue).toBe(ticket.status === 'Assigned' ? 'Assigned' : ticket.status);
      }
    }
    expect(demo.runs).toHaveLength(6);
  });

  it('dates every ticket in the past', () => {
    for (const ticket of demo.tickets) expect(Date.parse(ticket.createdAt)).toBeLessThan(now.getTime());
  });
});
