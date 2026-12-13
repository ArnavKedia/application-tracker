import { ACTIVE_STATUSES, STATUSES, STATUS_LABELS } from '../constants.js';
import { daysUntil, formatDate } from '../utils/dates.js';

function plural(count, word) {
  return `${count} ${word}${count === 1 ? '' : 's'}`;
}

// Only in-progress applications get a warning about their deadline.
function getUrgency(application) {
  if (!application.deadline || !ACTIVE_STATUSES.includes(application.status)) {
    return null;
  }
  const days = daysUntil(application.deadline);
  if (days < 0) return { tone: 'late', text: `Overdue by ${plural(-days, 'day')}` };
  if (days === 0) return { tone: 'soon', text: 'Due today' };
  if (days <= 3) return { tone: 'soon', text: `Due in ${plural(days, 'day')}` };
  return null;
}

export default function ApplicationRow({
  application,
  busy,
  onEdit,
  onDelete,
  onStatusChange,
}) {
  const { _id, company, role, status, deadline, appliedDate, link, notes } = application;
  const urgency = getUrgency(application);
  // Only render links that are real web addresses.
  const safeLink = link && /^https?:\/\//i.test(link) ? link : '';

  return (
    <li className="app-row" data-status={status}>
      <div>
        <h3 className="app-company">{company}</h3>
        <p className="app-role">{role}</p>

        <div className="app-meta">
          {appliedDate && <span>Applied {formatDate(appliedDate)}</span>}
          {deadline && (
            <span>
              Deadline {formatDate(deadline)}
              {urgency && (
                <>
                  {' '}
                  <span className={`pill pill-${urgency.tone}`}>{urgency.text}</span>
                </>
              )}
            </span>
          )}
          {safeLink && (
            <a href={safeLink} target="_blank" rel="noopener noreferrer">
              Open posting
            </a>
          )}
        </div>

        {notes && <p className="app-notes">{notes}</p>}
      </div>

      <div className="app-side">
        <label className="sr-only" htmlFor={`status-${_id}`}>
          Status for {company}
        </label>
        <select
          id={`status-${_id}`}
          className="status-select"
          value={status}
          disabled={busy}
          onChange={(event) => onStatusChange(application, event.target.value)}
        >
          {STATUSES.map((option) => (
            <option key={option} value={option}>
              {STATUS_LABELS[option]}
            </option>
          ))}
        </select>

        <div className="app-actions">
          <button
            type="button"
            className="btn btn-small"
            disabled={busy}
            onClick={() => onEdit(application)}
            aria-label={`Edit ${company} application`}
          >
            Edit
          </button>
          <button
            type="button"
            className="btn btn-small btn-danger"
            disabled={busy}
            onClick={() => onDelete(application)}
            aria-label={`Delete ${company} application`}
          >
            Delete
          </button>
        </div>
      </div>
    </li>
  );
}
