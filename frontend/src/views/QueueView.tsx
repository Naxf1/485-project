import { useEffect, useState } from 'react';
import { api, type TicketWithSuggestion } from '../api';
import { StatusBadge } from '../components/Badges';
import { TicketStub } from '../components/TicketStub';
import { TodayPanel } from '../components/TodayPanel';
import { priorityRank } from '../format';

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
    <div className="with-today">
      <div className="stack">
        <div className="page-head">
          <div>
            <h1>Review queue</h1>
            <p className="muted">Nothing is assigned until you approve or edit the agent’s suggestion.</p>
          </div>
        </div>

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

        <section className="ticket-list" role="tabpanel" aria-label={active.label}>
          {list.length === 0 ? (
            <p className="card empty">{active.empty}</p>
          ) : (
            <ul className="queue">
              {list.map((ticket) => {
                const priority = effectivePriority(ticket);
                const category = ticket.category ?? ticket.suggestion?.category ?? null;
                const deciding = tab === 'decide';
                return (
                  <li key={ticket.id}>
                    <TicketStub
                      ticket={ticket}
                      category={category}
                      priority={priority}
                      onOpen={onOpen}
                      note={
                        deciding &&
                        (ticket.suggestion ? (
                          <span className="queue-reason">
                            <span className="agent-tag">Agent</span>
                            {ticket.suggestion.reason}
                          </span>
                        ) : (
                          <span className="queue-reason is-flag">
                            <span className="agent-tag">Agent</span>
                            No suggestion — decide manually
                          </span>
                        ))
                      }
                      badges={
                        deciding ? (
                          ticket.suggestion?.needsHuman && <span className="badge badge-warn">Needs human</span>
                        ) : (
                          <StatusBadge status={ticket.status} />
                        )
                      }
                    />
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>

      <TodayPanel
        rows={[
          { label: 'Waiting for you', value: waiting.length },
          { label: 'High or urgent', value: urgent, tone: 'hot' },
          { label: 'Flagged by agent', value: flagged, tone: 'warn' },
          { label: 'In work', value: byTab('work').length },
        ]}
      />
    </div>
  );
}
