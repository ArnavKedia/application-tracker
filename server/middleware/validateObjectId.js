import AppError from '../utils/AppError.js';

// Used with router.param('id', ...) so every route containing :id checks it first.
// A MongoDB id is exactly 24 hexadecimal characters.
export default function validateObjectId(req, res, next, id) {
  if (!/^[0-9a-fA-F]{24}$/.test(id)) {
    return next(new AppError('Invalid application id.', 400));
  }
  return next();
}
