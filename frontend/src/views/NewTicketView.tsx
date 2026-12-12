import { useState } from 'react';
import {
  BUILDINGS,
  api,
  ApiError,
  type NewTicketInput,
  type Suggestion,
  type Ticket,
} from '../api';
import { SuggestionCard } from '../components/SuggestionCard';
import { TicketStub } from '../components/TicketStub';
import { TriagePipeline } from '../components/TriagePipeline';
import { SoundOffIcon, SoundOnIcon } from '../components/Icons';
import { playPrintSound, primePrintSound, setSoundEnabled, soundEnabled } from '../printSound';

const LINE_COLOURS = ['plumbing', 'urgent', 'furniture', 'electrical', 'hvac', 'it'];

const EMPTY: NewTicketInput = {
  title: '',
  description: '',
  building: '',
  room: '',
};

const TITLE_MAX = 80;
const DESCRIPTION_MAX = 1000;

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
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [busy, setBusy] = useState(false);
  const [sound, setSound] = useState(soundEnabled);

  const toggleSound = (): void => {
    setSoundEnabled(!sound);
    setSound(!sound);
  };

  const update = (field: keyof NewTicketInput) => (value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const submit = async (event: React.FormEvent): Promise<void> => {
    event.preventDefault();
    primePrintSound();
    setBusy(true);
    setErrors({});
    setSuggestion(null);

    try {
      const result = await api.createTicket(form);
      setSuggestion(result.suggestion);
      setTicket(result.ticket);
      playPrintSound();
    } catch (error) {
      if (error instanceof ApiError) {
        setErrors(
          Object.keys(error.fieldErrors).length > 0 ? error.fieldErrors : { _form: error.message },
        );
      } else {
        setErrors({ _form: 'The ticket could not be submitted.' });
      }
    } finally {
      setBusy(false);
    }
  };

  const printed = suggestion !== null && ticket !== null;
  const state = busy ? 'working' : printed ? 'printed' : 'ready';
  const statusText = busy
    ? 'Reading your report…'
    : printed
      ? `Ticket ${ticket.id} printed`
      : 'Ready';

  const reset = (): void => {
    setSuggestion(null);
    setTicket(null);
    setForm(EMPTY);
  };

  return (
    <div className="machine-page">
      <section className="machine-col">
        <div className="page-head">
          <div>
            <h1>Report a problem</h1>
            <p className="muted">
              Type it into the machine. Your ticket prints below once the agent has read it.
            </p>
          </div>
        </div>

        <form className={`machine is-${state}`} onSubmit={(event) => void submit(event)} noValidate>
          <div className="machine-head">
            <span className="machine-lamp" aria-hidden="true" />
            <span className="machine-name">Fixlane</span>
            <span className="machine-status" role="status">
              <span className="machine-kind">Ticket machine · </span>
              {statusText}
            </span>
            <span className="machine-lines" aria-hidden="true">
              {LINE_COLOURS.map((line) => (
                <i key={line} className={`machine-line-${line}`} />
              ))}
            </span>
            <button
              type="button"
              className="machine-sound"
              onClick={toggleSound}
              aria-pressed={sound}
            >
              {sound ? <SoundOnIcon /> : <SoundOffIcon />}
              Sound
            </button>
          </div>

          <div className="machine-screen">
            <fieldset disabled={busy || printed} className="plain-fieldset">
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
                  aria-describedby={errors.description ? 'description-error' : 'description-hint'}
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
                    Mention safety risks (smoke, sparks, gas, water on the floor) so it is
                    prioritised.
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
          </div>

          <div className="machine-controls">
            {busy ? (
              <TriagePipeline finished={false} />
            ) : printed ? (
              <>
                <button type="button" className="button" onClick={() => onOpen(ticket.id)}>
                  View ticket
                </button>
                <button type="button" className="button button-quiet" onClick={reset}>
                  Report another problem
                </button>
                <button type="button" className="button button-quiet" onClick={onCreated}>
                  My tickets
                </button>
              </>
            ) : (
              <>
                <button type="submit" className="button">
                  Print my ticket
                </button>
                <span className="machine-note">
                  The agent suggests a category, priority and technician; a supervisor approves.
                </span>
              </>
            )}
          </div>

          <div className="machine-slot" aria-hidden="true">
            <span className="machine-slot-mouth" />
            {busy && <span className="machine-feed" />}
            {!printed && !busy && (
              <span className="machine-slot-label">Your ticket prints here</span>
            )}
          </div>
        </form>

        {printed && (
          <div className="machine-out">
            <TicketStub
              ticket={ticket}
              category={suggestion.category}
              priority={suggestion.priority}
              onOpen={onOpen}
              note={
                <span className="queue-reason">
                  <span className="agent-tag">Agent</span>
                  {suggestion.reason}
                </span>
              }
              badges={
                suggestion.needsHuman && <span className="badge badge-warn">Needs human</span>
              }
            />
          </div>
        )}

        {printed && <SuggestionCard suggestion={suggestion} />}
      </section>

      <aside className="card how-card" aria-labelledby="how-title">
        <h2 id="how-title">How it works</h2>
        <ol>
          <li>Describe the problem and where it is.</li>
          <li>Press Print. The agent reads it and checks the room's history.</li>
          <li>Your ticket comes out with its number and suggested priority.</li>
          <li>A supervisor approves before a technician is sent.</li>
        </ol>
      </aside>
    </div>
  );
}
