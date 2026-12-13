import AppError from '../utils/AppError.js';

// Runs when no route matched the request.
export function notFound(req, res, next) {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404));
}

// Every error ends up here and leaves in the same shape the frontend expects:
// { message: "...", errors: { field: "..." } }   (errors is optional)
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  // Errors we threw deliberately.
  if (err instanceof AppError) {
    return res.status(err.status).json({ message: err.message, errors: err.errors });
  }

  // Mongoose schema validation failed (required, enum, maxlength, link format, bad date...).
  if (err.name === 'ValidationError') {
    const errors = {};
    for (const [path, fieldError] of Object.entries(err.errors)) {
      errors[path] =
        fieldError.name === 'CastError' ? `${path} has an invalid value.` : fieldError.message;
    }
    return res.status(400).json({ message: 'Please fix the highlighted fields.', errors });
  }

  if (err.name === 'CastError') {
    return res.status(400).json({ message: `Invalid value for ${err.path}.` });
  }

  // express.json() could not parse the request body.
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Request body is not valid JSON.' });
  }
  if (err.type === 'entity.too.large') {
    return res.status(413).json({ message: 'Request body is too large.' });
  }

  // Anything else is a bug or an infrastructure problem. Log it, but do not leak details.
  console.error(err);
  return res
    .status(500)
    .json({ message: 'Something went wrong on the server. Please try again.' });
}
