// Express 5 sends errors thrown in async route handlers here automatically,
// so controllers can simply do: res.status(404); throw new Error('...').

// Unknown /api route → 404
export const notFound = (req, res, next) => {
  res.status(404);
  next(new Error(`Not found: ${req.originalUrl}`));
};

// One place that turns every error into { message } with the right status code
export const errorHandler = (err, req, res, next) => {
  // If a controller already chose a status (400, 401, 403, 404) keep it, else 500
  // (some library errors carry their own err.status instead)
  let statusCode = res.statusCode >= 400 ? res.statusCode : err.status || 500;
  let message = err.message;

  // Mongoose validation failed (e.g. a required field is missing) → 400
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = Object.values(err.errors)
      .map((e) => e.message)
      .join(', ');
  }

  // Invalid MongoDB id in the URL, e.g. /api/products/abc → 404
  if (err.name === 'CastError' && err.kind === 'ObjectId') {
    statusCode = 404;
    message = 'Resource not found';
  }

  // Unique index broken (e.g. email or SKU already used) → 400
  if (err.code === 11000) {
    statusCode = 400;
    const field = Object.keys(err.keyValue || {})[0] || 'value';
    message = `${field === 'sku' ? 'SKU' : field} already exists`;
  }

  // Bad JSON in the request body → 400
  if (err.type === 'entity.parse.failed') {
    statusCode = 400;
    message = 'Invalid JSON in request body';
  }

  if (statusCode === 500) console.error(err);

  res.status(statusCode).json({ message });
};
