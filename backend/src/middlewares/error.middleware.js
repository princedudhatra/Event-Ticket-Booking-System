const mongoose = require('mongoose');
const { AppError } = require('../utils/ApiError');

function errorHandler(error, _req, res, _next) {
  if (error instanceof SyntaxError && error.type === 'entity.parse.failed') {
    res.status(400).json({
      success: false,
      message: 'Invalid JSON payload',
    });
    return;
  }

  if (error instanceof AppError || (error && typeof error.statusCode === 'number')) {
    res.status(error.statusCode).json({
      success: false,
      message: error.message,
      ...(error.errors ? { errors: error.errors } : {}),
    });
    return;
  }

  if (error instanceof mongoose.Error.CastError) {
    res.status(400).json({
      success: false,
      message: `Invalid ${error.path || 'ID'} format`,
    });
    return;
  }

  if (error instanceof mongoose.Error.ValidationError) {
    res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: Object.values(error.errors).map((err) => ({
        field: err.path,
        message: err.message,
      })),
    });
    return;
  }

  if (typeof error === 'object' && error !== null && error.code === 11000) {
    res.status(409).json({
      success: false,
      message: 'Resource already exists',
    });
    return;
  }

  console.error('Unexpected error:', error);

  res.status(500).json({
    success: false,
    message: 'Internal server error',
  });
}

module.exports = { errorHandler };
