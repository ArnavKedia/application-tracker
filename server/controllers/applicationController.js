import Application, { STATUSES } from '../models/Application.js';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';

// Only these fields can be written from a request (stops people sending _id, createdAt, etc.).
const EDITABLE_FIELDS = ['company', 'role', 'status', 'appliedDate', 'deadline', 'link', 'notes'];
const DAY_MS = 24 * 60 * 60 * 1000;

// Copies the allowed fields from the request body, trims text and turns "" dates into null.
function pickFields(body) {
  const data = {};
  for (const field of EDITABLE_FIELDS) {
    if (body?.[field] === undefined) continue;
    const value = body[field];
    data[field] = typeof value === 'string' ? value.trim() : value;
  }
  for (const field of ['appliedDate', 'deadline']) {
    if (data[field] === '') data[field] = null;
  }
  return data;
}

const toDay = (date) => new Date(date).toISOString().slice(0, 10);

// Business rules that the schema cannot express on its own.
// Dates arrive as "YYYY-MM-DD" and are stored as midnight UTC, so we allow one day
// of slack to avoid rejecting a valid "today" for users in other time zones.
function checkDates(data, existing) {
  const errors = {};
  const now = new Date();
  const startOfTodayUTC = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());

  if (data.appliedDate) {
    const applied = new Date(data.appliedDate);
    if (!Number.isNaN(applied.getTime()) && applied.getTime() > now.getTime() + DAY_MS) {
      errors.appliedDate = 'Applied date cannot be in the future.';
    }
  }

  if (data.deadline) {
    const deadline = new Date(data.deadline);
    // On edits, a deadline that has not changed is allowed to be in the past.
    const unchanged = existing?.deadline && toDay(existing.deadline) === toDay(deadline);
    if (
      !Number.isNaN(deadline.getTime()) &&
      !unchanged &&
      deadline.getTime() < startOfTodayUTC - DAY_MS
    ) {
      errors.deadline = 'Deadline cannot be in the past.';
    }
  }

  if (Object.keys(errors).length > 0) {
    throw new AppError('Please fix the highlighted fields.', 400, errors);
  }
}

// Turns user text into a safe regular expression ("(" would otherwise crash the query).
function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// GET /api/applications?status=Interview&search=zoho
export const getApplications = asyncHandler(async (req, res) => {
  const { status, search } = req.query;
  const filter = {};

  if (status) {
    if (!STATUSES.includes(status)) {
      throw new AppError(`Status must be one of: ${STATUSES.join(', ')}.`, 400);
    }
    filter.status = status;
  }

  if (typeof search === 'string' && search.trim()) {
    filter.company = { $regex: escapeRegex(search.trim()), $options: 'i' };
  }

  const applications = await Application.find(filter).sort({ createdAt: -1 });
  res.json(applications);
});

// GET /api/applications/stats  ->  [{ _id: "Applied", count: 3 }, ...]
export const getStats = asyncHandler(async (req, res) => {
  const stats = await Application.aggregate([
    { $group: { _id: '$status', count: { $sum: 1 } } },
    { $sort: { _id: 1 } },
  ]);
  res.json(stats);
});

// GET /api/applications/:id
export const getApplication = asyncHandler(async (req, res) => {
  const application = await Application.findById(req.params.id);
  if (!application) throw new AppError('Application not found.', 404);
  res.json(application);
});

// POST /api/applications
export const createApplication = asyncHandler(async (req, res) => {
  const data = pickFields(req.body);
  checkDates(data);
  const application = await Application.create(data);
  res.status(201).json(application);
});

// PUT /api/applications/:id   (partial bodies are fine, e.g. { status: "OA" })
export const updateApplication = asyncHandler(async (req, res) => {
  const application = await Application.findById(req.params.id);
  if (!application) throw new AppError('Application not found.', 404);

  const data = pickFields(req.body);
  if (Object.keys(data).length === 0) {
    throw new AppError('No valid fields to update.', 400);
  }

  checkDates(data, application);
  application.set(data);
  await application.save(); // runs the schema validators again
  res.json(application);
});

// DELETE /api/applications/:id
export const deleteApplication = asyncHandler(async (req, res) => {
  const application = await Application.findByIdAndDelete(req.params.id);
  if (!application) throw new AppError('Application not found.', 404);
  res.json({ message: 'Application deleted.', id: application._id });
});
