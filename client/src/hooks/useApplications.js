import { useCallback, useEffect, useState } from 'react';
import { getApplications, getStats } from '../api/applications.js';

// Loads the filtered list and the status counts. Call refresh() after any
// create, update or delete to load both again.
export default function useApplications({ status, search }) {
  const [applications, setApplications] = useState([]);
  const [stats, setStats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  // `ignore` stops an old, slow response from overwriting a newer one.
  useEffect(() => {
    let ignore = false;
    setLoading(true);
    getApplications({ status, search })
      .then((data) => {
        if (ignore) return;
        setApplications(data);
        setError('');
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, [status, search, reloadKey]);

  // Counts ignore the filters, so they load separately.
  useEffect(() => {
    let ignore = false;
    getStats()
      .then((data) => {
        if (!ignore) setStats(data);
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      });
    return () => {
      ignore = true;
    };
  }, [reloadKey]);

  const refresh = useCallback(() => setReloadKey((key) => key + 1), []);

  return { applications, stats, loading, error, refresh };
}
