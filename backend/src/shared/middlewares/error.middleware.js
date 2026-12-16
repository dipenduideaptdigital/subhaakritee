import { StatusCodes } from "http-status-codes";
import { ZodError } from "zod";

export const globalErrorHandler = (err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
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