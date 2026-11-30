import { useEffect, useState } from 'react';
import {
  BUILDINGS,
  api,
  ApiError,
  type NewTicketInput,
  type Suggestion,
} from '../api';
import { Spinner } from '../components/Badges';
import { SuggestionCard } from '../components/SuggestionCard';

const EMPTY: NewTicketInput = { title: '', description: '', building: '', room: '' };

const TITLE_MAX = 80;
const DESCRIPTION_MAX = 1000;

const TRIAGE_STEPS = [
  'Reading your description',
  'Checking recent tickets in this room',
  'Looking for an available technician',
  'Writing the suggestion',
];

function TriageProgress(): JSX.Element {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(
      () => setStep((current) => Math.min(current + 1, TRIAGE_STEPS.length - 1)),
      1400,
    );
    return () => window.clearInterval(timer);
  }, []);

  return (
    <section className="triage-progress" role="status" aria-live="polite">
      <div className="triage-head">
        <Spinner />
        <strong>The triage agent is working…</strong>
      </div>
      <ol className="triage-steps">
        {TRIAGE_STEPS.map((label, index) => (
          <li
            key={label}
            className={index < step ? 'is-done' : index === step ? 'is-current' : undefined}
          >
            {label}
          </li>
        ))}
      </ol>
    </section>
  );
}

export function NewTicketView({
  onCreated,
  onOpen,
}: {
  onCreated: () => void;
  onOpen: (id: string) => void;
}): JSX.Element {
  const [form, setForm] = useState<NewTicketInput>(EMPTY);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [suggestion, setSuggestion] = useState<Suggestion | null>(null);
  const [ticketId, setTicketId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const update = (field: keyof NewTicketInput) => (value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const submit = async (event: React.FormEvent): Promise<void> => {
    event.preventDefault();
    setBusy(true);
    setErrors({});
    setSuggestion(null);

    try {
      const result = await api.createTicket(form);
      setSuggestion(result.suggestion);
      setTicketId(result.ticket.id);
      setForm(EMPTY);
    } catch (error) {
      if (error instanceof ApiError) {
        setErrors(
          Object.keys(error.fieldErrors).length > 0
            ? error.fieldErrors
            : { _form: error.message },
        );
      } else {
        setErrors({ _form: 'The ticket could not be submitted.' });
      }
    } finally {
      setBusy(false);
    }
  };

  if (suggestion && ticketId) {
    return (
      <div className="stack">
        <section className="card success-card">
          <div className="success-mark" aria-hidden="true">
            ✓
          </div>
          <div>
            <h1>Ticket {ticketId} submitted</h1>
            <p className="muted">
              Here is what the agent suggests. A supervisor will approve or change it before a
              technician is assigned — you can follow the status in My tickets.
            </p>
          </div>
        </section>

        <SuggestionCard suggestion={suggestion} />

        <div className="actions">
          <button type="button" className="button" onClick={() => onOpen(ticketId)}>
            View ticket
          </button>
          <button
            type="button"
            className="button button-quiet"
            onClick={() => {
              setSuggestion(null);
              setTicketId(null);
            }}
          >
            Report another problem
          </button>
          <button type="button" className="button button-quiet" onClick={onCreated}>
            My tickets
          </button>
        </div>
      </div>
    );
  }

  return (
    <section className="card">
      <div className="page-head">
        <div>
          <h1>Report a problem</h1>
          <p className="muted">
            Describe what is wrong and where. The triage agent suggests a category, priority and
            technician; a supervisor approves before anything is assigned.
          </p>
        </div>
      </div>

      <form onSubmit={(event) => void submit(event)} noValidate>
        <fieldset disabled={busy} className="plain-fieldset">
          <div className="field">
            <div className="label-row">
              <label htmlFor="title">Title</label>
              <span className="counter">
                {form.title.length}/{TITLE_MAX}
              </span>
            </div>
            <input
              id="title"
              value={form.title}
              onChange={(event) => update('title')(event.target.value)}
              placeholder="e.g. AC not cooling"
              aria-invalid={errors.title ? true : undefined}
              aria-describedby={errors.title ? 'title-error' : undefined}
              maxLength={TITLE_MAX}
              required
            />
            {errors.title && (
              <p className="field-error" id="title-error">
                {errors.title}
              </p>
            )}
          </div>

          <div className="field">
            <div className="label-row">
              <label htmlFor="description">Description</label>
              <span className="counter">
                {form.description.length}/{DESCRIPTION_MAX}
              </span>
            </div>
            <textarea
              id="description"
              value={form.description}
              onChange={(event) => update('description')(event.target.value)}
              placeholder="What happened, since when, and is the room still usable?"
              aria-invalid={errors.description ? true : undefined}
              aria-describedby={
                errors.description ? 'description-error' : 'description-hint'
              }
              rows={5}
              maxLength={DESCRIPTION_MAX}
              required
            />
            {errors.description ? (
              <p className="field-error" id="description-error">
                {errors.description}
              </p>
            ) : (
              <p className="hint" id="description-hint">
                Mention safety risks (smoke, sparks, gas, water on the floor) so it is prioritised.
              </p>
            )}
          </div>

          <div className="field-row">
            <div className="field">
              <label htmlFor="building">Building</label>
              <select
                id="building"
                value={form.building}
                onChange={(event) => update('building')(event.target.value)}
                aria-invalid={errors.building ? true : undefined}
                aria-describedby={errors.building ? 'building-error' : undefined}
                required
              >
                <option value="">Choose a building</option>
                {BUILDINGS.map((building) => (
                  <option key={building} value={building}>
                    {building}
                  </option>
                ))}
              </select>
              {errors.building && (
                <p className="field-error" id="building-error">
                  {errors.building}
                </p>
              )}
            </div>

            <div className="field">
              <label htmlFor="room">Room</label>
              <input
                id="room"
                value={form.room}
                onChange={(event) => update('room')(event.target.value)}
                placeholder="2A-15"
                aria-invalid={errors.room ? true : undefined}
                aria-describedby={errors.room ? 'room-error' : undefined}
                required
              />
              {errors.room && (
                <p className="field-error" id="room-error">
                  {errors.room}
                </p>
              )}
            </div>
          </div>
        </fieldset>

        {errors._form && (
          <p className="alert" role="alert">
            {errors._form}
          </p>
        )}

        {busy ? (
          <TriageProgress />
        ) : (
          <button type="submit" className="button">
            Submit ticket
          </button>
        )}
      </form>
    </section>
  );
}
