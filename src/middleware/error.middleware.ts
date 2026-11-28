import type { Request, Response, NextFunction, ErrorRequestHandler } from "express";
import { AppError } from "../utils/AppError";

const globalErrorHandler: ErrorRequestHandler = (err, req, res, next) => {
  let statusCode = 500;
  let message = "Internal Server Error";
  let errors: Array<{ field: string; message: string }> | undefined = undefined;

  if (err instanceof AppError) {
    statusCode = err.statusCode;
    message = err.message;
    errors = err.errors;
  } else if (err.name === "JsonWebTokenError" || err.name === "TokenExpiredError") {
    statusCode = 401;
    message = "Unauthorized access";
  } else if (err.code === "23505") {
    statusCode = 409;
    message = "Duplicate entry";
  } else if (err.code === "23503") {
    statusCode = 400;
    message = "Foreign key constraint violation";
  } else if (err.code === "23514") {
    statusCode = 400;
    message = "Check constraint violation";
  } else if (err.message) {
    message = err.message;
    if (err.statusCode) {
      statusCode = err.statusCode;
    }
  }

  const responsePayload: {
    success: boolean;
    message: string;
    errors?: Array<{ field: string; message: string }>;
  } = {
    success: false,
    message,
  };

  if (errors && errors.length > 0) {
    responsePayload.errors = errors;
  }

  res.status(statusCode).json(responsePayload);
};

export default globalErrorHandler;
