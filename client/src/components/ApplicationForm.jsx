import { useEffect, useRef, useState } from 'react';
import { createApplication, updateApplication } from '../api/applications.js';
import { NOTES_MAX, STATUSES, STATUS_LABELS } from '../constants.js';
import { todayISO, toDateInputValue } from '../utils/dates.js';
import { validateApplication } from '../utils/validate.js';

function toFormValues(application) {
  if (!application) {
    return {
      company: '',
      role: '',
      status: 'Applied',
      appliedDate: todayISO(),
      deadline: '',
      link: '',
      notes: '',
    };
  }
  return {
    company: application.company ?? '',
    role: application.role ?? '',
    status: application.status ?? 'Applied',
    appliedDate: toDateInputValue(application.appliedDate),
    deadline: toDateInputValue(application.deadline),
    link: application.link ?? '',
    notes: application.notes ?? '',
  };
}

// Cleans the form values before they are sent to the API.
// Empty dates become null so the server can clear them.
function toPayload(values) {
  return {
    company: values.company.trim(),
    role: values.role.trim(),
    status: values.status,
    appliedDate: values.appliedDate || null,
    deadline: values.deadline || null,
    link: values.link.trim(),
    notes: values.notes.trim(),
  };
}

function Field({ id, label, hint, error, children }) {
  return (
    <div className="field">
      <label htmlFor={id}>
        {label}
        {hint && <span className="field-hint"> {hint}</span>}
      </label>
      {children}
      {error && (
        <p className="field-error" id={`${id}-error`}>
          {error}
        </p>
      )}
    </div>
  );
}

// Add/edit form. Pass `application` to edit it, or null to add a new one.
// It uses the native <dialog> element, which handles the dark backdrop,
// keyboard focus and the Esc key for us.
export default function ApplicationForm({ application, onClose, onSaved }) {
  const isEditing = Boolean(application);
  const originalDeadline = toDateInputValue(application?.deadline);
  const dialogRef = useRef(null);

  const [values, setValues] = useState(() => toFormValues(application));
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  function handleChange(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
  }

  // Props shared by every input: value, change handler and error wiring.
  function inputProps(name) {
    return {
      id: name,
      name,
      value: values[name],
      onChange: handleChange,
      className: 'input',
      'aria-invalid': Boolean(errors[name]),
      'aria-describedby': errors[name] ? `${name}-error` : undefined,
    };
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitError('');

    const foundErrors = validateApplication(values, originalDeadline);
    if (Object.keys(foundErrors).length > 0) {
      setErrors(foundErrors);
      return;
    }

    setSaving(true);
    try {
      const payload = toPayload(values);
      if (isEditing) {
        await updateApplication(application._id, payload);
      } else {
        await createApplication(payload);
      }
      onSaved(isEditing ? 'updated' : 'added');
    } catch (err) {
      // Show the server's per-field messages if it sent any.
      if (err.fieldErrors) setErrors(err.fieldErrors);
      setSubmitError(err.message);
      setSaving(false);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className="dialog"
      aria-labelledby="form-title"
      onClose={onClose}
    >
      <form className="form" onSubmit={handleSubmit} noValidate>
        <h2 id="form-title">{isEditing ? 'Edit application' : 'Add application'}</h2>

        <Field id="company" label="Company" error={errors.company}>
          <input {...inputProps('company')} type="text" maxLength={100} />
        </Field>

        <Field id="role" label="Role" error={errors.role}>
          <input {...inputProps('role')} type="text" maxLength={100} />
        </Field>

        <div className="form-row">
          <Field id="status" label="Status" error={errors.status}>
            <select {...inputProps('status')}>
              {STATUSES.map((status) => (
                <option key={status} value={status}>
                  {STATUS_LABELS[status]}
                </option>
              ))}
            </select>
          </Field>

          <Field id="appliedDate" label="Applied on" error={errors.appliedDate}>
            <input {...inputProps('appliedDate')} type="date" max={todayISO()} />
          </Field>
        </div>

        <Field id="deadline" label="Deadline" hint="(optional)" error={errors.deadline}>
          <input {...inputProps('deadline')} type="date" />
        </Field>

        <Field id="link" label="Posting link" hint="(optional)" error={errors.link}>
          <input
            {...inputProps('link')}
            type="url"
            placeholder="https://company.com/careers/role"
          />
        </Field>

        <Field
          id="notes"
          label="Notes"
          hint={`(optional, ${values.notes.length}/${NOTES_MAX})`}
          error={errors.notes}
        >
          <textarea {...inputProps('notes')} rows={4} />
        </Field>

        {submitError && (
          <p className="field-error" role="alert">
            {submitError}
          </p>
        )}

        <div className="form-actions">
          <button
            type="button"
            className="btn"
            disabled={saving}
            onClick={() => dialogRef.current?.close()}
          >
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving…' : isEditing ? 'Save changes' : 'Add application'}
          </button>
        </div>
      </form>
    </dialog>
  );
}
