import env from "../config/env.js";

export const notFound = (req, res, next) => {
  const error = new Error(
    `Route not found: ${req.method} ${req.path}`
  );

  error.statusCode = 404;

  next(error);
};

export const errorHandler = (
  err,
  req,
  res,
  next
) => {
  if (res.headersSent) {
    return next(err);
  }

  let statusCode =
    err.statusCode || err.status || 500;

  let message =
    err.message || "Internal server error";

  // Invalid MongoDB ID

  if (err.name === "CastError") {
    statusCode = 400;
    message = "Invalid resource ID";
  }

  // Duplicate database entry

  if (err.code === 11000) {
    statusCode = 409;
    message = "Record already exists";
  }

  // Database validation error

  if (err.name === "ValidationError") {
    statusCode = 400;

    message = Object.values(err.errors)
      .map((item) => item.message)
      .join(", ");
  }

  // Invalid JWT token

  if (err.name === "JsonWebTokenError") {
    statusCode = 401;
    message = "Invalid authentication token";
  }

  // Expired JWT token

  if (err.name === "TokenExpiredError") {
    statusCode = 401;
    message = "Session expired. Please login again.";
  }

  if (env.NODE_ENV === "development") {
    console.error("Server error:", err.message);
  }

  res.status(statusCode).json({
    success: false,

    message:
      env.NODE_ENV === "production" &&
      statusCode >= 500
        ? "Internal server error"
        : message,

    ...(env.NODE_ENV === "development" && {
      stack: err.stack,
    }),
  });
};