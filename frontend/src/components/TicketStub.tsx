import type { ReactNode } from 'react';
import type { Ticket } from '../api';
import { fullDate, timeAgo } from '../format';
import { MetroLine } from './MetroLine';

/**
 * One ticket in a list, shaped like a real paper ticket: the body carries the problem,
 * the agent's note and the metro line; the tear-off stub carries the ticket number and is
 * filled with its priority colour. Notches and a dashed tear line sit between the two.
 */
export function TicketStub({
  ticket,
  category,
  priority,
  note,
  badges,
  onOpen,
}: {
  ticket: Pick<Ticket, 'id' | 'title' | 'building' | 'room' | 'createdAt' | 'status'>;
  category: string | null;
  priority: string | null;
  note?: ReactNode;
  badges?: ReactNode;
  onOpen: (id: string) => void;
}): JSX.Element {
  const tone = (priority ?? 'none').toLowerCase();

  return (
    <button
      type="button"
      className={`ticket pr-${tone}`}
      onClick={() => onOpen(ticket.id)}
    >
      <span className="ticket-body">
        <span className="queue-main">
          <span className="queue-title">
            {ticket.title}
            <span className="visually-hidden">
              , ticket {ticket.id}, {priority ? `${priority} priority` : 'no priority'}
            </span>
          </span>
          <span className="queue-place">
            {ticket.building} · {ticket.room} ·{' '}
            <span title={fullDate(ticket.createdAt)}>{timeAgo(ticket.createdAt)}</span>
          </span>
          {note}
          {badges && <span className="ticket-badges">{badges}</span>}
        </span>
        <MetroLine category={category} status={ticket.status} />
      </span>
      <span className="ticket-stub" aria-hidden="true">
        <span className="stub-label">Ticket</span>
        <span className="stub-id">{ticket.id}</span>
        <span className="stub-priority">{priority ?? 'No priority'}</span>
      </span>
    </button>
  );
}
