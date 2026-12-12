import { useEffect, useState } from 'react';

const STEPS = [
  'Ticket received',
  'Reading description',
  'Checking room history',
  'Finding a technician',
  'Suggestion ready',
];

/**
 * How long each in-between step stays "current" while the agent is still working. The last
 * step only lights once the answer has really arrived.
 */
const STEP_MS = 1300;

type StepState = 'done' | 'here' | 'todo' | 'flagged';

function stepState(index: number, active: number, finished: boolean, flagged: boolean): StepState {
  if (finished) {
    return flagged && index === STEPS.length - 1 ? 'flagged' : 'done';
  }
  if (index < active) return 'done';
  if (index === active) return 'here';
  return 'todo';
}

/**
 * The agent's work shown on the ticket machine's display: a lit readout of the current
 * step and a row of lamps that light one by one. While `finished` is false the lamps
 * advance on a timer (the API answers in one response, so the steps are indicative).
 */
export function TriagePipeline({
  finished,
  flagged = false,
}: {
  finished: boolean;
  flagged?: boolean;
}): JSX.Element {
  const [active, setActive] = useState(1);

  useEffect(() => {
    if (finished) return;
    const timer = window.setInterval(
      () => setActive((current) => Math.min(current + 1, STEPS.length - 2)),
      STEP_MS,
    );
    return () => window.clearInterval(timer);
  }, [finished]);

  const reached = finished ? STEPS.length - 1 : active;
  const readout = finished
    ? flagged
      ? 'Done · flagged for a supervisor'
      : 'Done · suggestion ready'
    : `${STEPS[reached]}…`;

  return (
    <section
      className={finished ? 'machine-display is-finished' : 'machine-display'}
      aria-label="Triage progress"
    >
      <p className="display-readout" role="status" aria-live="polite">
        <span className="display-tag">Agent</span>
        <span className="display-text">{readout}</span>
        <span className="display-count" aria-hidden="true">
          {reached + 1}/{STEPS.length}
        </span>
      </p>
      <ol className="display-lamps">
        {STEPS.map((label, index) => {
          const state = stepState(index, active, finished, flagged);
          return (
            <li
              key={label}
              className={`display-lamp is-${state}`}
              aria-current={state === 'here' ? 'step' : undefined}
            >
              <span className="visually-hidden">
                {label}
                {state === 'done' ? ', done' : state === 'todo' ? ', waiting' : ''}
              </span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
