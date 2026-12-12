import type { AgentRunRecord, AuditEntry, Suggestion, Ticket } from '../src/domain/types.js';
import { seedHistory } from './seed-data.js';

const HOUR = 3_600_000;

interface DemoSpec {
  id: string;
  reporterId: 'U-17' | 'U-18';
  title: string;
  description: string;
  building: string;
  room: string;
  status: Extract<Ticket['status'], 'Triaged' | 'Assigned' | 'InProgress' | 'Resolved'>;
  category: NonNullable<Ticket['category']>;
  priority: NonNullable<Ticket['priority']>;
  technician: string;
  hoursAgo: number;
  reason: string;
  reply: string;
}

/**
 * A small, clean data set for demos: three tickets per reporter, one waiting for the
 * supervisor, one in work and one resolved. The 12-ticket seed in `seed-data.ts` stays the
 * fixture the tests use.
 */
const specs: DemoSpec[] = [
  {
    id: 'T-1001',
    reporterId: 'U-17',
    title: 'Socket sparking near the door',
    description: 'The wall socket beside the door sparks when a laptop is plugged in. Smoke smell.',
    building: 'Building 6',
    room: '2A-15',
    status: 'Resolved',
    category: 'Electrical',
    priority: 'Urgent',
    technician: 'TECH-01',
    hoursAgo: 30,
    reason: 'Sparks and a smoke smell are a fire risk, so Urgent. No earlier reports in this room.',
    reply: 'Thanks for reporting. An electrician will check the socket in room 2A-15 right away.',
  },
  {
    id: 'T-1002',
    reporterId: 'U-18',
    title: 'Spilled drink in the corridor',
    description: 'Someone spilled a drink outside room 3C-21 and the floor is sticky.',
    building: 'Building 3',
    room: '3C-21',
    status: 'Resolved',
    category: 'Cleaning',
    priority: 'Low',
    technician: 'TECH-06',
    hoursAgo: 26,
    reason: 'A sticky floor is a small cleaning job and the corridor is usable, so Low.',
    reply: 'Thanks for reporting. The cleaning team will clean the corridor outside room 3C-21.',
  },
  {
    id: 'T-1003',
    reporterId: 'U-17',
    title: 'Projector does not turn on',
    description: 'The ceiling projector in the library study room stays black before a lecture.',
    building: 'Library',
    room: '1B-04',
    status: 'InProgress',
    category: 'IT',
    priority: 'High',
    technician: 'TECH-04',
    hoursAgo: 6,
    reason: 'The room cannot be used for the lecture without the projector, so High.',
    reply: 'Thanks for reporting. An IT technician will check the projector in room 1B-04 today.',
  },
  {
    id: 'T-1004',
    reporterId: 'U-18',
    title: 'Slow drain in the lab sink',
    description: 'The sink in room 1A-02 drains very slowly but the lab is still usable.',
    building: 'Building 5',
    room: '1A-02',
    status: 'Assigned',
    category: 'Plumbing',
    priority: 'Medium',
    technician: 'TECH-02',
    hoursAgo: 4,
    reason: 'The lab is still usable with a slow drain, so Medium. No earlier plumbing tickets here.',
    reply: 'Thanks for reporting. A plumber will check the sink in room 1A-02.',
  },
  {
    id: 'T-1005',
    reporterId: 'U-17',
    title: 'AC not cooling in the lab',
    description: 'The air conditioning in room 2A-05 blows warm air and the room is very hot.',
    building: 'Building 2',
    room: '2A-05',
    status: 'Triaged',
    category: 'HVAC',
    priority: 'High',
    technician: 'TECH-03',
    hoursAgo: 1,
    reason: 'A very hot room is hard to use, so High. Yousef is an available HVAC technician.',
    reply: 'Thanks for reporting. An HVAC technician will check the AC in room 2A-05 today.',
  },
  {
    id: 'T-1006',
    reporterId: 'U-18',
    title: 'Ceiling light flickering',
    description: 'The ceiling light at the sports hall entrance flickers all the time.',
    building: 'Sports Hall',
    room: '1A-01',
    status: 'Triaged',
    category: 'Electrical',
    priority: 'Medium',
    technician: 'TECH-04',
    hoursAgo: 0.5,
    reason: 'A flickering light is annoying but the entrance is usable, so Medium.',
    reply: 'Thanks for reporting. An electrician will check the light at the sports hall entrance.',
  },
];

export interface DemoData {
  tickets: Ticket[];
  suggestions: Suggestion[];
  runs: AgentRunRecord[];
  audit: AuditEntry[];
}

export function buildDemoData(now: Date): DemoData {
  const tickets: Ticket[] = specs.map((spec) => {
    const createdAt = new Date(now.getTime() - spec.hoursAgo * HOUR);
    const decided = spec.status !== 'Triaged';
    return {
      id: spec.id,
      title: spec.title,
      description: spec.description,
      building: spec.building,
      room: spec.room,
      reporterId: spec.reporterId,
      status: spec.status,
      category: decided ? spec.category : null,
      priority: decided ? spec.priority : null,
      assignedTo: decided ? spec.technician : null,
      duplicateOf: null,
      createdAt: createdAt.toISOString(),
      approvedBy: decided ? 'SUP-01' : null,
      approvedAt: decided
        ? new Date(createdAt.getTime() + spec.hoursAgo * 0.2 * HOUR).toISOString()
        : null,
      humanOverride: false,
    };
  });

  const suggestions: Suggestion[] = specs.map((spec) => ({
    ticketId: spec.id,
    category: spec.category,
    priority: spec.priority,
    possibleDuplicateOf: null,
    suggestedTechnician: spec.technician,
    draftReply: spec.reply,
    reason: spec.reason,
    needsHuman: false,
  }));

  return { tickets, suggestions, ...seedHistory(now, tickets) };
}
