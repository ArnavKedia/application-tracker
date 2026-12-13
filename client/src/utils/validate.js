import { NOTES_MAX, STATUSES } from '../constants.js';
import { todayISO } from './dates.js';

function isHttpUrl(text) {
  try {
    const url = new URL(text);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

// Returns an object like { company: "message" }. Empty object = valid.
// originalDeadline is '' for a new application. A deadline is only checked
// against today's date when it is new or has been changed, so editing the
// notes of an application whose deadline has passed still works.
export function validateApplication(values, originalDeadline = '') {
  const errors = {};
  const today = todayISO();

  if (!values.company.trim()) {
    errors.company = 'Enter the company name.';
  } else if (values.company.trim().length > 100) {
    errors.company = 'Company name must be 100 characters or fewer.';
  }

  if (!values.role.trim()) {
    errors.role = 'Enter the role you applied for.';
  } else if (values.role.trim().length > 100) {
    errors.role = 'Role must be 100 characters or fewer.';
  }

  if (!STATUSES.includes(values.status)) {
    errors.status = 'Choose a status.';
  }

  if (values.appliedDate && values.appliedDate > today) {
    errors.appliedDate = 'Applied date cannot be in the future.';
  }

  if (values.deadline && values.deadline !== originalDeadline && values.deadline < today) {
    errors.deadline = 'Deadline cannot be in the past.';
  }

  if (values.link.trim() && !isHttpUrl(values.link.trim())) {
    errors.link = 'Enter a full link that starts with http:// or https://.';
  }

  if (values.notes.length > NOTES_MAX) {
    errors.notes = `Notes must be ${NOTES_MAX} characters or fewer.`;
  }

  return errors;
}
