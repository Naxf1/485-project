import { useEffect, useState } from 'react';
import { api, type TicketWithSuggestion } from '../api';
import { StatusBadge } from '../components/Badges';
import { PlusIcon } from '../components/Icons';
import { TicketStub } from '../components/TicketStub';
import { TodayPanel } from '../components/TodayPanel';

export function MyTicketsView({
  onOpen,
  onNew,
}: {
  onOpen: (id: string) => void;
  onNew: () => void;
}): JSX.Element {
  const [tickets, setTickets] = useState<TicketWithSuggestion[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .listTickets()
      .then((result) =>
        setTickets(
          [...result.tickets].sort(
            (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
          ),
        ),
      )
      .catch(() => setError('Your tickets could not be loaded.'));
  }, []);

  if (error) {
    return (
      <p className="alert" role="alert">
        {error}
      </p>
    );
  }

  if (!tickets) {
    return <p className="muted loading-line">Loading tickets…</p>;
  }

  const open = tickets.filter((ticket) => ticket.status !== 'Resolved' && ticket.status !== 'Duplicate').length;
  const resolved = tickets.filter((ticket) => ticket.status === 'Resolved').length;
  const waiting = tickets.filter((ticket) => ticket.status === 'New' || ticket.status === 'Triaged').length;

  return (
    <div className="with-today">
      <div className="stack">
        <div className="page-head">
          <div>
            <h1>My tickets</h1>
            <p className="muted">
              {tickets.length === 0
                ? 'You have not reported anything yet.'
                : 'Each ticket travels its line from New to Resolved.'}
            </p>
          </div>
          <button type="button" className="button" onClick={onNew}>
            <PlusIcon /> New ticket
          </button>
        </div>

        {tickets.length === 0 ? (
          <div className="card empty">
            <p>Something broken on campus? Report it and the agent will suggest where it goes.</p>
            <button type="button" className="button" onClick={onNew}>
              Report a problem
            </button>
          </div>
        ) : (
          <ul className="queue" aria-label="Your reported tickets">
            {tickets.map((ticket) => (
              <li key={ticket.id}>
                <TicketStub
                  ticket={ticket}
                  category={ticket.category ?? ticket.suggestion?.category ?? null}
                  priority={ticket.priority ?? ticket.suggestion?.priority ?? null}
                  onOpen={onOpen}
                  badges={<StatusBadge status={ticket.status} />}
                />
              </li>
            ))}
          </ul>
        )}
      </div>

      <TodayPanel
        title="Your tickets"
        rows={[
          { label: 'Reported', value: tickets.length },
          { label: 'Still open', value: open },
          { label: 'Waiting for a supervisor', value: waiting, tone: 'warn' },
          { label: 'Resolved', value: resolved },
        ]}
      />
    </div>
  );
}
