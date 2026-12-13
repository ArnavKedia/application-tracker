// Dates travel between the form, the API and the screen as "YYYY-MM-DD"
// strings. We build Date objects from the year/month/day parts (local time)
// instead of using new Date("YYYY-MM-DD"), which is parsed as UTC and can
// show the wrong day in some time zones.

const pad = (n) => String(n).padStart(2, '0');

export function todayISO() {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

// The API returns full ISO timestamps; <input type="date"> needs YYYY-MM-DD.
export function toDateInputValue(value) {
  return value ? String(value).slice(0, 10) : '';
}

function parseISODate(iso) {
  const [year, month, day] = iso.split('-').map(Number);
  return new Date(year, month - 1, day);
}

export function formatDate(value) {
  const iso = toDateInputValue(value);
  if (!iso) return '';
  return parseISODate(iso).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

// Whole days from today until the date (negative if it has passed).
export function daysUntil(value) {
  const iso = toDateInputValue(value);
  if (!iso) return null;
  const today = parseISODate(todayISO());
  return Math.round((parseISODate(iso) - today) / 86400000);
}
