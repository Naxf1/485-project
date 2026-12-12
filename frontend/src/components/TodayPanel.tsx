export interface TodayRow {
  label: string;
  value: number;
  tone?: 'hot' | 'warn';
}

/** The day's counts as a ruled list: label on the left, the number on the right. */
export function TodayPanel({ title = 'Today', rows }: { title?: string; rows: TodayRow[] }): JSX.Element {
  return (
    <aside className="today" aria-labelledby="today-title">
      <h2 id="today-title">{title}</h2>
      <dl className="today-list">
        {rows.map((row) => (
          <div key={row.label} className={row.tone && row.value > 0 ? `today-row is-${row.tone}` : 'today-row'}>
            <dt>{row.label}</dt>
            <dd>{row.value}</dd>
          </div>
        ))}
      </dl>
    </aside>
  );
}
