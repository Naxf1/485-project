const PRIORITY_RANK: Record<string, number> = { Urgent: 0, High: 1, Medium: 2, Low: 3 };

/** "just now", "12 min ago", "3 h ago", "2 d ago", then a short date. */
export function timeAgo(iso: string, now: number = Date.now()): string {
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return '';
  const seconds = Math.max(0, Math.round((now - then) / 1000));
  if (seconds < 60) return 'just now';
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} h ago`;
  const days = Math.round(hours / 24);
  if (days < 7) return `${days} d ago`;
  return new Date(iso).toLocaleDateString();
}

export function fullDate(iso: string): string {
  return new Date(iso).toLocaleString();
}

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const first = parts[0]?.[0] ?? '';
  const last = parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? '') : '';
  return (first + last).toUpperCase() || '?';
}

/** Lower rank sorts first: Urgent, High, Medium, Low, then unknown. */
export function priorityRank(priority: string | null | undefined): number {
  return priority ? (PRIORITY_RANK[priority] ?? 4) : 4;
}

export const STATUS_STEPS = ['New', 'Triaged', 'Assigned', 'InProgress', 'Resolved'] as const;

export function statusLabel(status: string): string {
  return status === 'InProgress' ? 'In progress' : status;
}
