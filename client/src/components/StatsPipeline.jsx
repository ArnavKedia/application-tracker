import { STATUSES, STATUS_LABELS } from '../constants.js';

// Dashboard and status filter in one: each stage shows how many applications
// are in it, and clicking a stage filters the list below to that status.
export default function StatsPipeline({ stats, activeStatus, onSelect }) {
  // stats looks like [{ _id: "Applied", count: 3 }, ...]; turn it into
  // { Applied: 3 } so a missing status simply counts as 0.
  const counts = Object.fromEntries(stats.map((row) => [row._id, row.count]));
  const total = stats.reduce((sum, row) => sum + row.count, 0);

  return (
    <div className="pipeline" role="group" aria-label="Filter by status">
      <button
        type="button"
        className="stage"
        aria-pressed={activeStatus === ''}
        onClick={() => onSelect('')}
      >
        <span className="stage-count">{total}</span>
        <span className="stage-label">All applications</span>
      </button>

      {STATUSES.map((status) => (
        <button
          key={status}
          type="button"
          className="stage"
          data-status={status}
          aria-pressed={activeStatus === status}
          onClick={() => onSelect(activeStatus === status ? '' : status)}
        >
          <span className="stage-count">{counts[status] ?? 0}</span>
          <span className="stage-label">{STATUS_LABELS[status]}</span>
        </button>
      ))}
    </div>
  );
}
