// middlewares/errorHandler.js
// Central error handler — every controller forwards errors here via
// asyncHandler/next(err) instead of formatting responses inline.

const ApiError = require('../utils/ApiError');

function notFoundHandler(req, res, next) {
  next(ApiError.notFound(`Route not found: ${req.method} ${req.originalUrl}`));
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  let { statusCode, message, errors } = err;

  // Normalise well-known non-ApiError failures.
  if (!statusCode) {
    if (err.code === 'ER_DUP_ENTRY') {
      statusCode = 409;
      message = 'A record with these details already exists';
    } else if (err.code === 'ER_NO_REFERENCED_ROW_2' || err.code === 'ER_ROW_IS_REFERENCED_2') {
      statusCode = 409;
      message = 'This action conflicts with related data';
    } else {
      statusCode = 500;
      message = message || 'Internal server error';
    }
  }

  if (process.env.NODE_ENV !== 'production') {
    console.error(err);
  }

  res.status(statusCode).json({
    success: false,
    message,
    errors: errors || undefined,
  });
}

module.exports = { notFoundHandler, errorHandler };
