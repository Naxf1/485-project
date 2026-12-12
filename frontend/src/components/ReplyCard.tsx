import type { Suggestion } from '../api';
import { CategoryBadge, PriorityBadge } from './Badges';

/** The reporter's view of a suggestion: the label of their ticket and the reply to them. */
export function ReplyCard({ suggestion }: { suggestion: Suggestion }): JSX.Element {
  return (
    <section className="ai-card" aria-live="polite" aria-labelledby="reply-title">
      <header className="ai-head">
        <h2 id="reply-title">Reply to you</h2>
      </header>

      <dl className="ai-grid">
        <div>
          <dt>Category</dt>
          <dd>
            <CategoryBadge category={suggestion.category} />
          </dd>
        </div>
        <div>
          <dt>Priority</dt>
          <dd>
            <PriorityBadge priority={suggestion.priority} />
          </dd>
        </div>
      </dl>

      {suggestion.draftReply && <blockquote className="reply">{suggestion.draftReply}</blockquote>}

      <p className="muted small">A supervisor checks your ticket before a technician is sent.</p>
    </section>
  );
}
