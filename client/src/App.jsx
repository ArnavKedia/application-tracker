import { useEffect, useState } from 'react';
import { deleteApplication, updateApplication } from './api/applications.js';
import ApplicationForm from './components/ApplicationForm.jsx';
import ApplicationList from './components/ApplicationList.jsx';
import FilterBar from './components/FilterBar.jsx';
import StatsPipeline from './components/StatsPipeline.jsx';
import { STATUS_LABELS } from './constants.js';
import useApplications from './hooks/useApplications.js';
import useDebounce from './hooks/useDebounce.js';

export default function App() {
  // Filters
  const [statusFilter, setStatusFilter] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const search = useDebounce(searchInput.trim(), 300);

  // formTarget: null = form closed, 'new' = add form, an object = editing it.
  const [formTarget, setFormTarget] = useState(null);
  const [notice, setNotice] = useState('');
  const [actionError, setActionError] = useState('');
  const [busyId, setBusyId] = useState(null);

  const { applications, stats, loading, error, refresh } = useApplications({
    status: statusFilter,
    search,
  });

  const hasFilters = Boolean(statusFilter || searchInput);
  const totalCount = stats.reduce((sum, row) => sum + row.count, 0);

  // Hide the success message after a few seconds.
  useEffect(() => {
    if (!notice) return undefined;
    const timer = setTimeout(() => setNotice(''), 3000);
    return () => clearTimeout(timer);
  }, [notice]);

  function clearFilters() {
    setStatusFilter('');
    setSearchInput('');
  }

  function handleSaved(action) {
    setFormTarget(null);
    setNotice(`Application ${action}.`);
    refresh();
  }

  async function handleStatusChange(application, status) {
    setBusyId(application._id);
    setActionError('');
    try {
      await updateApplication(application._id, { status });
      setNotice(`${application.company} moved to ${STATUS_LABELS[status]}.`);
      refresh();
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(application) {
    const confirmed = window.confirm(
      `Delete the ${application.role} application at ${application.company}? This cannot be undone.`
    );
    if (!confirmed) return;

    setBusyId(application._id);
    setActionError('');
    try {
      await deleteApplication(application._id);
      setNotice('Application deleted.');
      refresh();
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  function renderContent() {
    if (loading && applications.length === 0) {
      return <p className="loading">Loading applications…</p>;
    }

    if (applications.length === 0 && !error) {
      if (hasFilters) {
        return (
          <div className="empty">
            <h2>No applications match</h2>
            <p>Try a different company name or status.</p>
            <button type="button" className="btn" onClick={clearFilters}>
              Clear filters
            </button>
          </div>
        );
      }
      return (
        <div className="empty">
          <h2>No applications yet</h2>
          <p>Add the first company you have applied to and track it from here.</p>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setFormTarget('new')}
          >
            Add application
          </button>
        </div>
      );
    }

    return (
      <ApplicationList
        applications={applications}
        busyId={busyId}
        onEdit={setFormTarget}
        onDelete={handleDelete}
        onStatusChange={handleStatusChange}
      />
    );
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>Application tracker</h1>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => setFormTarget('new')}
        >
          Add application
        </button>
      </header>

      {notice && (
        <p className="notice" role="status">
          {notice}
        </p>
      )}

      {(error || actionError) && (
        <div className="banner-error" role="alert">
          <span>{error || actionError}</span>
          <button type="button" className="btn btn-small" onClick={refresh}>
            Try again
          </button>
        </div>
      )}

      <StatsPipeline
        stats={stats}
        activeStatus={statusFilter}
        onSelect={setStatusFilter}
      />

      {(totalCount > 0 || hasFilters) && (
        <FilterBar
          search={searchInput}
          onSearchChange={setSearchInput}
          status={statusFilter}
          resultCount={applications.length}
          loading={loading}
          onClear={clearFilters}
        />
      )}

      {renderContent()}

      {formTarget && (
        <ApplicationForm
          key={formTarget === 'new' ? 'new' : formTarget._id}
          application={formTarget === 'new' ? null : formTarget}
          onClose={() => setFormTarget(null)}
          onSaved={handleSaved}
        />
      )}
    </div>
  );
}
