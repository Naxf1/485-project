import { useCallback, useEffect, useState } from 'react';
import {
  CATEGORIES,
  PRIORITIES,
  api,
  ApiError,
  type Category,
  type Priority,
  type AgentRun,
  type AuditEntry,
  type Suggestion,
  type Technician,
  type Ticket,
} from '../api';
import { CategoryBadge, PriorityBadge, Spinner, StatusBadge } from '../components/Badges';
import { ReplyCard } from '../components/ReplyCard';
import { SuggestionCard } from '../components/SuggestionCard';
import { fullDate, timeAgo } from '../format';
import { ArrowLeftIcon, CheckIcon } from '../components/Icons';
import { TicketReceipt } from '../components/TicketReceipt';
import { buildTicketLog } from '../ticketLog';

interface Draft {
  category: Category;
  priority: Priority;
  assignedTo: string;
  draftReply: string;
}

const toDraft = (ticket: Ticket, suggestion: Suggestion | null): Draft => ({
  category: suggestion?.category ?? ticket.category ?? 'Other',
  priority: suggestion?.priority ?? ticket.priority ?? 'Medium',
  assignedTo: suggestion?.suggestedTechnician ?? ticket.assignedTo ?? '',
  draftReply: suggestion?.draftReply ?? '',
});

export function ReviewView({
  ticketId,
  role,
  viewerId,
  onBack,
}: {
  ticketId: string;
  role: 'reporter' | 'supervisor';
  viewerId: string;
  onBack: () => void;
}): JSX.Element {
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [suggestion, setSuggestion] = useState<Suggestion | null>(null);
  const [runs, setRuns] = useState<AgentRun[]>([]);
  const [history, setHistory] = useState<AuditEntry[]>([]);
  const [technicians, setTechnicians] = useState<Technician[]>([]);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const result = await api.getTicket(ticketId);
      setTicket(result.ticket);
      setSuggestion(result.suggestion);
      setRuns(result.runs);
      setHistory(result.history);
      setDraft(toDraft(result.ticket, result.suggestion));

      if (role === 'supervisor') {
        const list = await api.technicians();
        setTechnicians(list.technicians);
      }
    } catch {
      setError('This ticket could not be loaded.');
    }
  }, [ticketId, role]);

  useEffect(() => {
    void load();
  }, [load]);

  const run = async (action: () => Promise<unknown>, message: string): Promise<void> => {
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      await action();
      await load();
      setEditing(false);
      setNotice(message);
    } catch (caught) {
      if (caught instanceof ApiError) setError(caught.message);
      else setError('The action failed.');
    } finally {
      setBusy(false);
    }
  };

  const technicianName = (id: string): string => {
    const found = technicians.find((technician) => technician.id === id);
    return found ? `${found.name} (${found.id})` : id;
  };

  const back = (
    <button type="button" className="back-link" onClick={onBack}>
      <ArrowLeftIcon /> Back to {role === 'supervisor' ? 'queue' : 'my tickets'}
    </button>
  );

  if (error && !ticket) {
    return (
      <div className="stack">
        {back}
        <p className="alert" role="alert">
          {error}
        </p>
      </div>
    );
  }

  if (!ticket || !draft) {
    return <p className="muted loading-line">Loading ticket…</p>;
  }

  const canDecide =
    role === 'supervisor' && (ticket.status === 'New' || ticket.status === 'Triaged');
  const isSupervisor = role === 'supervisor';
  const decided = ticket.status !== 'New' && ticket.status !== 'Triaged';
  const now = Date.now();
  const log = buildTicketLog({
    ticket,
    suggestion,
    runs,
    history,
    viewerId,
    now,
    name: isSupervisor ? technicianName : undefined,
  });

  return (
    <div className="stack">
      {back}

      <section className="card ticket-card">
        <div className="ticket-main">
          <div className="ticket-head">
            <div>
              <h1>{ticket.title}</h1>
              <p className="ticket-meta">
                <span className="ticket-id">{ticket.id}</span> {ticket.building} · Room{' '}
                {ticket.room} ·{' '}
                <span title={fullDate(ticket.createdAt)}>Reported {timeAgo(ticket.createdAt)}</span>
              </p>
            </div>
            <StatusBadge status={ticket.status} />
          </div>

          {ticket.status === 'Duplicate' && (
            <p className="alert alert-info" role="status">
              Closed as a duplicate of an earlier ticket.
            </p>
          )}
          <p className="description">{ticket.description}</p>

          {decided && (
            <dl className="facts">
              <div>
                <dt>Category</dt>
                <dd>
                  <CategoryBadge category={ticket.category} />
                </dd>
              </div>
              <div>
                <dt>Priority</dt>
                <dd>
                  <PriorityBadge priority={ticket.priority} />
                </dd>
              </div>
              <div>
                <dt>Assigned to</dt>
                <dd>{ticket.assignedTo ? technicianName(ticket.assignedTo) : '—'}</dd>
              </div>
              {ticket.duplicateOf && (
                <div>
                  <dt>Duplicate of</dt>
                  <dd>{ticket.duplicateOf}</dd>
                </div>
              )}
              {ticket.approvedBy && (
                <div>
                  <dt>Approved by</dt>
                  <dd>
                    {ticket.approvedBy}
                    {ticket.humanOverride && (
                      <span className="badge badge-info override">edited</span>
                    )}
                  </dd>
                </div>
              )}
            </dl>
          )}
        </div>

        <TicketReceipt
          ticketId={ticket.id}
          category={ticket.category ?? suggestion?.category ?? null}
          log={log}
          now={now}
        />
      </section>

      {notice && (
        <p className="alert alert-ok" role="status">
          {notice}
        </p>
      )}
      {error && (
        <p className="alert" role="alert">
          {error}
        </p>
      )}

      <div className={canDecide ? 'review-grid' : undefined}>
        {suggestion ? (
          isSupervisor ? (
            <SuggestionCard suggestion={suggestion} technicianName={technicianName} />
          ) : (
            <ReplyCard suggestion={suggestion} />
          )
        ) : (
          canDecide && (
            <p className="alert alert-warn" role="status">
              The agent produced no suggestion for this ticket. Edit the fields to decide manually.
            </p>
          )
        )}

        {canDecide && (
          <aside className="card decision">
            <h2>Your decision</h2>
            {!editing ? (
              <>
                <p className="muted small">
                  Approving accepts the suggested category, priority and technician as they are.
                </p>
                <button
                  type="button"
                  className="button button-block"
                  disabled={busy || !suggestion}
                  onClick={() =>
                    void run(() => api.approve(ticket.id), 'Suggestion approved and assigned.')
                  }
                >
                  {busy ? <Spinner /> : <CheckIcon />} Approve suggestion
                </button>
                <button
                  type="button"
                  className="button button-quiet button-block"
                  disabled={busy}
                  onClick={() => setEditing(true)}
                >
                  Edit before approving
                </button>
              </>
            ) : (
              <form
                className="edit-form"
                onSubmit={(event) => {
                  event.preventDefault();
                  void run(
                    () =>
                      api.edit(ticket.id, {
                        category: draft.category,
                        priority: draft.priority,
                        assignedTo: draft.assignedTo === '' ? null : draft.assignedTo,
                        draftReply: draft.draftReply === '' ? undefined : draft.draftReply,
                      }),
                    'Your changes were saved as a human override.',
                  );
                }}
              >
                <div className="field">
                  <label htmlFor="edit-category">Category</label>
                  <select
                    id="edit-category"
                    value={draft.category}
                    onChange={(event) =>
                      setDraft({ ...draft, category: event.target.value as Category })
                    }
                  >
                    {CATEGORIES.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="field">
                  <label htmlFor="edit-priority">Priority</label>
                  <select
                    id="edit-priority"
                    value={draft.priority}
                    onChange={(event) =>
                      setDraft({ ...draft, priority: event.target.value as Priority })
                    }
                  >
                    {PRIORITIES.map((priority) => (
                      <option key={priority} value={priority}>
                        {priority}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="field">
                  <label htmlFor="edit-technician">Technician</label>
                  <select
                    id="edit-technician"
                    value={draft.assignedTo}
                    onChange={(event) => setDraft({ ...draft, assignedTo: event.target.value })}
                  >
                    <option value="">No technician</option>
                    {technicians
                      .filter((technician) => technician.available)
                      .map((technician) => (
                        <option key={technician.id} value={technician.id}>
                          {technician.name} — {technician.skills.join(', ')}
                        </option>
                      ))}
                  </select>
                </div>

                <div className="field">
                  <div className="label-row">
                    <label htmlFor="edit-reply">Reply to reporter</label>
                    <span className="counter">{draft.draftReply.length}/300</span>
                  </div>
                  <textarea
                    id="edit-reply"
                    rows={4}
                    maxLength={300}
                    value={draft.draftReply}
                    onChange={(event) => setDraft({ ...draft, draftReply: event.target.value })}
                  />
                </div>

                <button type="submit" className="button button-block" disabled={busy}>
                  {busy && <Spinner />} Save and assign
                </button>
                <button
                  type="button"
                  className="button button-quiet button-block"
                  disabled={busy}
                  onClick={() => {
                    setDraft(toDraft(ticket, suggestion));
                    setEditing(false);
                  }}
                >
                  Cancel
                </button>
              </form>
            )}
          </aside>
        )}
      </div>

      {isSupervisor && (ticket.status === 'Assigned' || ticket.status === 'InProgress') && (
        <section className="card next-step">
          <div>
            <h2>Next step</h2>
            <p className="muted small">
              {ticket.status === 'Assigned'
                ? 'Mark the ticket in progress once the technician starts work.'
                : 'Mark the ticket resolved when the work is finished.'}
            </p>
          </div>
          {ticket.status === 'Assigned' ? (
            <button
              type="button"
              className="button"
              disabled={busy}
              onClick={() =>
                void run(() => api.setStatus(ticket.id, 'InProgress'), 'Ticket is in progress.')
              }
            >
              Mark in progress
            </button>
          ) : (
            <button
              type="button"
              className="button"
              disabled={busy}
              onClick={() =>
                void run(() => api.setStatus(ticket.id, 'Resolved'), 'Ticket resolved.')
              }
            >
              Mark resolved
            </button>
          )}
        </section>
      )}
    </div>
  );
}
