import { useEffect, useState } from 'react';
import { api, type TicketWithSuggestion } from '../api';
import { CategoryBadge, PriorityBadge, StatusBadge } from '../components/Badges';
import { fullDate, timeAgo } from '../format';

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

  return (
    <section className="card">
      <div className="page-head">
        <div>
          <h1>My tickets</h1>
          <p className="muted">
            {tickets.length === 0
              ? 'You have not reported anything yet.'
              : `${tickets.length} reported · ${open} still open`}
          </p>
        </div>
        <button type="button" className="button" onClick={onNew}>
          + New ticket
        </button>
      </div>

      {tickets.length === 0 ? (
        <div className="empty">
          <p>Something broken on campus? Report it and the agent will route it.</p>
          <button type="button" className="button" onClick={onNew}>
            Report a problem
          </button>
        </div>
      ) : (
        <div className="table-wrap">
          <table className="table table-click">
            <caption className="visually-hidden">Your reported tickets and their status</caption>
            <thead>
              <tr>
                <th scope="col">Ticket</th>
                <th scope="col">Status</th>
                <th scope="col">Category</th>
                <th scope="col">Priority</th>
                <th scope="col">Reported</th>
              </tr>
            </thead>
            <tbody>
              {tickets.map((ticket) => (
                <tr key={ticket.id} onClick={() => onOpen(ticket.id)}>
                  <td>
                    <button
                      type="button"
                      className="row-link"
                      onClick={(event) => {
                        event.stopPropagation();
                        onOpen(ticket.id);
                      }}
                    >
                      <span className="ticket-id">{ticket.id}</span>
                      <span className="ticket-title">{ticket.title}</span>
                    </button>
                    <span className="muted small">
                      {ticket.building} · {ticket.room}
                    </span>
                  </td>
                  <td>
                    <StatusBadge status={ticket.status} />
                  </td>
                  <td>
                    <CategoryBadge category={ticket.category ?? ticket.suggestion?.category ?? null} />
                  </td>
                  <td>
                    <PriorityBadge priority={ticket.priority ?? ticket.suggestion?.priority ?? null} />
                  </td>
                  <td title={fullDate(ticket.createdAt)} className="muted nowrap">
                    {timeAgo(ticket.createdAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
