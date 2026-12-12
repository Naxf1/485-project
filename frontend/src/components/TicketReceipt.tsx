import type { TicketLog } from '../ticketLog';
import { fullDate, statusLabel } from '../format';
import { lineClass } from './MetroLine';

/** "08:12" today, "Mon 08:12" this week, otherwise "12 Oct". */
function stamp(iso: string, now: number): string {
  const date = new Date(iso);
  const time = date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  if (date.toDateString() === new Date(now).toDateString()) return time;
  if (now - date.getTime() < 6 * 24 * 3_600_000) {
    return `${date.toLocaleDateString([], { weekday: 'short' })} ${time}`;
  }
  return date.toLocaleDateString([], { day: 'numeric', month: 'short' });
}

/**
 * The ticket's history printed as a receipt from a slot beside the ticket: a header like a
 * ticket stub, one line per station on a rail in the ticket's line colour, and a footer
 * saying how far along it is. The current line ends in a blinking print cursor.
 */
export function TicketReceipt({
  ticketId,
  category,
  log,
  now,
}: {
  ticketId: string;
  category: string | null;
  log: TicketLog;
  now: number;
}): JSX.Element {
  const finished = log.lines.every((line) => line.state === 'done');

  return (
    <aside className={`printer ${lineClass(category)}`} aria-labelledby="ticket-log-title">
      <p className="printer-head">
        <span className={finished ? 'printer-lamp is-idle' : 'printer-lamp'} aria-hidden="true" />
        <span id="ticket-log-title">Ticket log</span>
        <span aria-hidden="true">· {finished ? 'complete' : 'live'}</span>
      </p>
      <span className="printer-mouth" aria-hidden="true" />

      <div className="receipt">
        <div className="receipt-head">
          <span className="receipt-brand" aria-hidden="true">
            Fixlane
          </span>
          <span className="receipt-id">{ticketId}</span>
          <span className="receipt-line">
            <i aria-hidden="true" />
            {category ? `${category} line` : 'Unsorted'}
          </span>
        </div>

        <ol className="receipt-log">
          {log.lines.map((line) => (
            <li
              key={line.step}
              className={`receipt-entry is-${line.state}`}
              aria-current={line.state === 'here' ? 'step' : undefined}
            >
              {line.gap && <span className="receipt-gap">{line.gap}</span>}
              <span className="receipt-row">
                <span className="receipt-step">
                  {statusLabel(line.step)}
                  {line.state === 'here' && <span className="receipt-cursor" aria-hidden="true" />}
                </span>
                {line.at ? (
                  <time dateTime={line.at} title={fullDate(line.at)}>
                    {stamp(line.at, now)}
                  </time>
                ) : (
                  <span className="receipt-time-empty" aria-hidden="true">
                    —
                  </span>
                )}
              </span>
              {line.note && <span className="receipt-note">{line.note}</span>}
            </li>
          ))}
        </ol>

        <p className="receipt-foot">
          <b>{log.position}</b>
          {finished ? 'Thank you for reporting' : 'Keep this ticket until resolved'}
        </p>
      </div>
    </aside>
  );
}
