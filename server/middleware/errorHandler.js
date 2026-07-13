// Centralized error handler middleware
const errorHandler = (err, req, res, next) => {
  console.error('API Error Encountered:', err);

  let statusCode = err.statusCode || 500;
  let message = err.message || 'An unexpected server error occurred.';
  let errors = [];

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = 'Validation failed';
    errors = Object.values(err.errors).map((e) => e.message);
  }

  // Mongoose duplicate key error (code 11000)
  if (err.code === 11000) {
    statusCode = 409;
    message = 'Data conflict encountered';
    const field = Object.keys(err.keyValue)[0];
    errors = [`An employee with this ${field} already exists.`];
  }

  // Mongoose CastError (invalid ObjectId)
  if (err.name === 'CastError') {
    statusCode = 400;
    message = `Invalid format for field ${err.path}`;
    errors = [`The value '${err.value}' is not valid for ${err.path}.`];
  }

  return res.status(statusCode).json({
    success: false,
    message,
    errors: errors.length > 0 ? errors : [message]
  });
};

export default errorHandler;
