// Handle requests for routes that are not defined in the application.
export function notFound(req, res, next) {
  const error = new Error(`Route not found: ${req.method} ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
}

// Return a consistent JSON response for application errors.
export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);

  let statusCode = error.statusCode || error.status || 500;
  let message = error.message || "Internal server error.";

  if (error.name === "ValidationError" || error.name === "CastError" || error.name === "SyntaxError") {
    statusCode = 400;
    message = error.name === "ValidationError"
      ? Object.values(error.errors).map((item) => item.message).join(" ")
      : "Invalid request data.";
  }

  if (statusCode >= 500) {
    statusCode = 500;
    message = "Internal server error.";
    console.error(error);
  }

  return res.status(statusCode).json({ success: false, message });
}
