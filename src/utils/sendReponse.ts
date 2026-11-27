import type { Response } from "express";

type TResponse<T> = {
  statusCode: number;
  success: boolean;
  message?: string;
  data?: T;
  error?: any;
};

const sendResponse = <T>(res: Response, data: TResponse<T>) => {
  const statusCode =
    data.statusCode !== 500
      ? data.statusCode
      : data.error?.statusCode || 500;

  const message =
    data.message || (data.error instanceof Error ? data.error.message : data.error?.message);

  res.status(statusCode).json({
    success: data.success,
    message,
    data: data.data,
    error: data.error,
  });
};

export default sendResponse;
