import { useEffect, useState } from 'react';
import { api, type TicketWithSuggestion } from '../api';
import { CategoryBadge, PriorityBadge, StatusBadge } from '../components/Badges';
import { fullDate, priorityRank, timeAgo } from '../format';

type Tab = 'decide' | 'work' | 'closed';

const TABS: { id: Tab; label: string; statuses: string[]; empty: string }[] = [
  {
    id: 'decide',
    label: 'Needs decision',
    statuses: ['New', 'Triaged'],
    empty: 'Nothing is waiting for a decision. Nice work.',
  },
  {
    id: 'work',
    label: 'In work',
    statuses: ['Assigned', 'InProgress'],
    empty: 'No tickets are assigned or in progress.',
  },
  {
    id: 'closed',
    label: 'Closed',
    statuses: ['Resolved', 'Duplicate'],
    empty: 'No resolved or duplicate tickets yet.',
  },
];

const effectivePriority = (ticket: TicketWithSuggestion): string | null =>
  ticket.priority ?? ticket.suggestion?.priority ?? null;

export function QueueView({ onOpen }: { onOpen: (id: string) => void }): JSX.Element {
  const [tickets, setTickets] = useState<TicketWithSuggestion[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>('decide');

  useEffect(() => {
    api
      .listTickets()
      .then((result) => setTickets(result.tickets))
      .catch(() => setError('The queue could not be loaded.'));
  }, []);

  if (error) {
    return (
      <p className="alert" role="alert">
        {error}
      </p>
    );
  }

  if (!tickets) {
    return <p className="muted loading-line">Loading the queue…</p>;
  }

  const byTab = (id: Tab): TicketWithSuggestion[] => {
    const statuses = TABS.find((entry) => entry.id === id)?.statuses ?? [];
    return tickets
      .filter((ticket) => statuses.includes(ticket.status))
      .sort(
        (a, b) =>
          priorityRank(effectivePriority(a)) - priorityRank(effectivePriority(b)) ||
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      );
  };

  const waiting = byTab('decide');
  const urgent = waiting.filter((ticket) => {
    const priority = effectivePriority(ticket);
    return priority === 'Urgent' || priority === 'High';
  }).length;
  const flagged = waiting.filter((ticket) => !ticket.suggestion || ticket.suggestion.needsHuman).length;
  const active = TABS.find((entry) => entry.id === tab) ?? TABS[0]!;
  const list = byTab(tab);

  return (
    <div className="stack">
      <div className="page-head page-head-bare">
        <div>
          <h1>Review queue</h1>
          <p className="muted">Nothing is assigned until you approve or edit the agent’s suggestion.</p>
        </div>
      </div>

      <div className="stats">
        <div className="stat">
          <span className="stat-value">{waiting.length}</span>
          <span className="stat-label">Waiting for you</span>
        </div>
        <div className={urgent > 0 ? 'stat stat-hot' : 'stat'}>
          <span className="stat-value">{urgent}</span>
          <span className="stat-label">High or urgent</span>
        </div>
        <div className={flagged > 0 ? 'stat stat-warn' : 'stat'}>
          <span className="stat-value">{flagged}</span>
          <span className="stat-label">Flagged by agent</span>
        </div>
        <div className="stat">
          <span className="stat-value">{byTab('work').length}</span>
          <span className="stat-label">In work</span>
        </div>
      </div>

      <section className="card card-flush">
        <div className="tabs" role="tablist" aria-label="Ticket groups">
          {TABS.map((entry) => (
            <button
              key={entry.id}
              type="button"
              role="tab"
              aria-selected={tab === entry.id}
              className={tab === entry.id ? 'tab is-active' : 'tab'}
              onClick={() => setTab(entry.id)}
            >
              {entry.label}
              <span className="tab-count">{byTab(entry.id).length}</span>
            </button>
          ))}
        </div>

        {list.length === 0 ? (
          <p className="empty muted">{active.empty}</p>
        ) : (
          <ul className="queue" role="tabpanel">
            {list.map((ticket) => {
              const priority = effectivePriority(ticket);
              return (
                <li key={ticket.id}>
                  <button
                    type="button"
                    className={`queue-item prio-${(priority ?? 'none').toLowerCase()}`}
                    onClick={() => onOpen(ticket.id)}
                  >
                    <div className="queue-main">
                      <p className="queue-title">
                        <span className="ticket-id">{ticket.id}</span>
                        {ticket.title}
                      </p>
                      <p className="muted small">
                        {ticket.building} · {ticket.room} ·{' '}
                        <span title={fullDate(ticket.createdAt)}>{timeAgo(ticket.createdAt)}</span>
                      </p>
                      {tab === 'decide' && ticket.suggestion && (
                        <p className="queue-reason">
                          <span className="ai-tag">Agent</span>
                          {ticket.suggestion.reason}
                        </p>
                      )}
                    </div>
                    <div className="queue-meta">
                      {tab !== 'decide' && <StatusBadge status={ticket.status} />}
                      {ticket.suggestion || ticket.category ? (
                        <>
                          <CategoryBadge category={ticket.category ?? ticket.suggestion?.category ?? null} />
                          <PriorityBadge priority={priority} />
                          {tab === 'decide' && ticket.suggestion?.needsHuman && (
                            <span className="badge badge-warn">needs human</span>
                          )}
                        </>
                      ) : (
                        <span className="badge badge-warn">no suggestion</span>
                      )}
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
