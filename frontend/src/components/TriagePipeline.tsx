import { Fragment, useEffect, useState } from 'react';

const STEPS = [
  'Ticket received',
  'Reading description',
  'Checking room history',
  'Finding a technician',
  'Suggestion ready',
];

/** How long each in-between step stays "current" while the agent is still working. */
const STEP_MS = 1300;

type StepState = 'done' | 'current' | 'todo' | 'flagged';

function stepState(index: number, active: number, finished: boolean, flagged: boolean): StepState {
  if (finished) {
    return flagged && index === STEPS.length - 1 ? 'flagged' : 'done';
  }
  if (index < active) return 'done';
  if (index === active) return 'current';
  return 'todo';
}

function StepMark({ state, index }: { state: StepState; index: number }): JSX.Element {
  if (state === 'done') return <>✓</>;
  if (state === 'flagged') return <>!</>;
  return <>{index + 1}</>;
}

/**
 * The agent's work as a lane of circles joined by arrows. While `finished` is false the
 * lane advances on a timer (the API answers in one response, so the steps are indicative)
 * and the arrow into the current step flows. Once finished, every step is shown complete
 * and the lane stays on screen; `flagged` marks the last step for human review.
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
      () => setActive((current) => Math.min(current + 1, STEPS.length - 1)),
      STEP_MS,
    );
    return () => window.clearInterval(timer);
  }, [finished]);

  const summary = finished
    ? flagged
      ? 'Finished — flagged for a supervisor to check carefully'
      : 'Finished — suggestion ready for a supervisor'
    : 'The triage agent is working…';

  return (
    <section
      className={finished ? 'pipeline is-finished' : 'pipeline'}
      role="status"
      aria-live="polite"
      aria-label="Triage progress"
    >
      <p className="pipeline-summary">{summary}</p>
      <ol className="pipeline-lane">
        {STEPS.map((label, index) => {
          const state = stepState(index, active, finished, flagged);
          const incoming = index === 0 ? null : stepState(index - 1, active, finished, flagged);
          const flowing = !finished && state === 'current';
          const filled = state !== 'todo' && incoming !== 'todo';

          return (
            <Fragment key={label}>
              {index > 0 && (
                <li
                  className={`pipe ${filled ? 'is-filled' : ''} ${flowing ? 'is-flowing' : ''}`}
                  aria-hidden="true"
                >
                  <span className="pipe-line" />
                  <span className="pipe-head" />
                </li>
              )}
              <li className={`node is-${state}`} aria-current={state === 'current' ? 'step' : undefined}>
                <span className="node-dot">
                  <StepMark state={state} index={index} />
                </span>
                <span className="node-label">{label}</span>
              </li>
            </Fragment>
          );
        })}
      </ol>
    </section>
  );
}
