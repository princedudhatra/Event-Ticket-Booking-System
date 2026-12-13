/**
 * Application-level operational error with HTTP status code.
 */
class AppError extends Error {
  constructor(message, statusCode = 500, errors = undefined) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    if (errors) {
      this.errors = errors;
    }
  }
}

module.exports = {
  AppError,
  ApiError: AppError,
};
