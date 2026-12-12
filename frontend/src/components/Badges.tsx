import { statusLabel } from '../format';
import { lineClass } from './MetroLine';

export function StatusBadge({ status }: { status: string }): JSX.Element {
  return <span className={`badge badge-${status.toLowerCase()}`}>{statusLabel(status)}</span>;
}

export function PriorityBadge({ priority }: { priority: string | null }): JSX.Element {
  if (!priority) return <span className="muted">—</span>;
  return (
    <span className={`badge badge-${priority.toLowerCase()}`}>
      <span className="dot" aria-hidden="true" />
      {priority}
    </span>
  );
}

export function CategoryBadge({ category }: { category: string | null }): JSX.Element {
  if (!category) return <span className="muted">—</span>;
  return <span className={`badge badge-category ${lineClass(category)}`}>{category}</span>;
}

export function Avatar({ text, size = 'md' }: { text: string; size?: 'sm' | 'md' | 'lg' }): JSX.Element {
  return (
    <span className={`avatar avatar-${size}`} aria-hidden="true">
      {text}
    </span>
  );
}

export function Spinner(): JSX.Element {
  return <span className="spinner" aria-hidden="true" />;
}
