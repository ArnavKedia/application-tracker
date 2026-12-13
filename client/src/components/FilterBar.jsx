import { STATUS_LABELS } from '../constants.js';

export default function FilterBar({
  search,
  onSearchChange,
  status,
  resultCount,
  loading,
  onClear,
}) {
  const hasFilters = Boolean(search || status);

  return (
    <div className="filter-bar">
      <div className="search">
        <label htmlFor="search" className="sr-only">
          Search by company
        </label>
        <input
          id="search"
          type="search"
          className="input"
          placeholder="Search by company"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
        />
      </div>

      {hasFilters && (
        <>
          <span className="filter-summary" aria-live="polite">
            {loading
              ? 'Searching…'
              : `${resultCount} ${resultCount === 1 ? 'result' : 'results'}`}
            {status ? ` in ${STATUS_LABELS[status]}` : ''}
          </span>
          <button type="button" className="btn btn-small" onClick={onClear}>
            Clear filters
          </button>
        </>
      )}
    </div>
  );
}
