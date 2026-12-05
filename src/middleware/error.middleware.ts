import type { ErrorRequestHandler } from "express";
import { AppError } from "../utils/AppError";

interface ErrorDetails {
  statusCode: number;
  message: string;
  errors?: Array<{ field: string; message: string }>;
}

const PG_ERROR_MAP: Record<string, { statusCode: number; message: string }> = {
  "23505": { statusCode: 409, message: "Duplicate entry" },
  "23503": { statusCode: 400, message: "Foreign key constraint violation" },
  "23514": { statusCode: 400, message: "Check constraint violation" },
};

const JWT_ERROR_NAMES = new Set(["JsonWebTokenError", "TokenExpiredError"]);

const resolveErrorDetails = (err: any): ErrorDetails => {
  if (err instanceof AppError) {
    return {
      statusCode: err.statusCode,
      message: err.message,
      errors: err.errors,
    };
  }

  if (err?.name && JWT_ERROR_NAMES.has(err.name)) {
    return { statusCode: 401, message: "Unauthorized access" };
  }

  if (err?.code && PG_ERROR_MAP[err.code]) {
    return PG_ERROR_MAP[err.code];
  }

  return {
    statusCode: err?.statusCode || 500,
    message: err?.message || "Internal Server Error",
  };
};

const globalErrorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  const { statusCode, message, errors } = resolveErrorDetails(err);

  res.status(statusCode).json({
    success: false,
    message,
    ...(errors && errors.length > 0 ? { errors } : {}),
  });
};

export default globalErrorHandler;
