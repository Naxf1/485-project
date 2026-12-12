import { STATUS_STEPS, statusLabel } from '../format';

/** The CSS line class for a category: each category runs on its own coloured line. */
export function lineClass(category: string | null | undefined): string {
  return `line-${(category ?? 'none').toLowerCase()}`;
}

function stationIndex(status: string): number {
  if (status === 'Resolved') return STATUS_STEPS.length - 1;
  const index = STATUS_STEPS.indexOf(status as (typeof STATUS_STEPS)[number]);
  return index < 0 ? 0 : index;
}

/**
 * A ticket's lifecycle drawn as one metro line: the category picks the line colour, the
 * stations are New → Triaged → Assigned → In progress → Resolved. Filled stations are
 * behind the ticket, the ring is where it is now. A duplicate keeps its line, struck out.
 */
export function MetroLine({
  category,
  status,
  size = 'sm',
}: {
  category: string | null | undefined;
  status: string;
  size?: 'sm' | 'lg';
}): JSX.Element {
  const duplicate = status === 'Duplicate';
  const resolved = status === 'Resolved';
  const at = duplicate ? 0 : stationIndex(status);
  const progress = (at / (STATUS_STEPS.length - 1)) * 100;
  const lineName = category ? `${category} line` : 'Unsorted';
  const where = duplicate ? 'closed as duplicate' : resolved ? 'resolved' : `at ${statusLabel(status)}`;

  return (
    <div
      className={`metro metro-${size} ${lineClass(category)}${duplicate ? ' is-void' : ''}`}
      role="img"
      aria-label={`${lineName}, ${where}`}
    >
      <ol className="metro-rail" aria-hidden="true" style={{ ['--progress' as string]: progress }}>
        {STATUS_STEPS.map((step, index) => {
          const state = duplicate
            ? 'todo'
            : index < at || (resolved && index === at)
              ? 'done'
              : index === at
                ? 'here'
                : 'todo';
          return (
            <li key={step} className={`station is-${state}`}>
              {size === 'lg' && <span className="station-name">{statusLabel(step)}</span>}
            </li>
          );
        })}
      </ol>
      {size === 'sm' && (
        <p className="metro-caption" aria-hidden="true">
          {lineName} · {where}
        </p>
      )}
    </div>
  );
}
