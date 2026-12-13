// Express 4 does not catch errors from async functions by itself.
// This wrapper sends any rejected promise to the error-handling middleware.
export default function asyncHandler(fn) {
  return (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
}
