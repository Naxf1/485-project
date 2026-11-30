import type { Suggestion } from '../api';
import { CategoryBadge, PriorityBadge } from './Badges';

export function SuggestionCard({
  suggestion,
  technicianName,
  title = 'Agent suggestion',
}: {
  suggestion: Suggestion;
  technicianName?: (id: string) => string;
  title?: string;
}): JSX.Element {
  const tech = suggestion.suggestedTechnician;

  return (
    <section className="ai-card" aria-live="polite">
      <header className="ai-head">
        <h2>{title}</h2>
        {suggestion.needsHuman ? (
          <span className="badge badge-warn">Needs human review</span>
        ) : (
          <span className="badge badge-ok">Confident</span>
        )}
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
        <div>
          <dt>Technician</dt>
          <dd>{tech ? (technicianName ? technicianName(tech) : tech) : <span className="muted">None</span>}</dd>
        </div>
        <div>
          <dt>Possible duplicate</dt>
          <dd>{suggestion.possibleDuplicateOf ?? <span className="muted">None</span>}</dd>
        </div>
      </dl>

      <div className="ai-block">
        <h3>Why</h3>
        <p>{suggestion.reason}</p>
      </div>

      {suggestion.draftReply && (
        <div className="ai-block">
          <h3>Draft reply to reporter</h3>
          <blockquote className="reply">{suggestion.draftReply}</blockquote>
        </div>
      )}

      {suggestion.needsHuman && (
        <p className="alert" role="status">
          The agent was not confident, so a supervisor must look at this ticket carefully.
        </p>
      )}
    </section>
  );
}
