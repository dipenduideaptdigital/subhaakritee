import { StatusCodes } from "http-status-codes";
import { ZodError } from "zod";
import { logger } from "../../config/logger.js";

export const globalErrorHandler = (err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  if (req.method === "POST" && req.originalUrl.startsWith("/api/v1/uploads/")) {
    logger.warn({
      requestId: req.id,
      contentType: req.headers["content-type"],
      contentLength: req.headers["content-length"],
      code: err.code,
      type: err.type,
      statusCode: err.statusCode || err.status,
      reason: err.message,
    }, "Upload request failed");
  }

  if (err.code === "LIMIT_FILE_SIZE") {
    return res.status(413).json({
      success: false,
      message: "Image exceeds the 10 MB per-file upload limit.",
    });
  }

  // Handle Zod validation errors
  if (err instanceof ZodError) {
    const errors = err.issues.map((issue) => ({
      field: issue.path.join("."),
      message: issue.message
    }));

    return res.status(StatusCodes.BAD_REQUEST).json({
      success: false,
      message: errors[0]?.message || "Please check your input.",
      errors
    });
  }

  // Preserve existing application error handling
  const statusCode =
    err.statusCode || StatusCodes.INTERNAL_SERVER_ERROR;

  return res.status(statusCode).json({
    success: false,
    message: err.message || "Something went wrong",
    stack:
      process.env.NODE_ENV === "development"
        ? err.stack
        : undefined
  });
};