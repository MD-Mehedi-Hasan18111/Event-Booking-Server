import type { Response } from "express";

interface ApiResponsePayload<T> {
  statusCode: number;
  success: boolean;
  message?: string;
  data?: T;
  error?: any;
}

const resolveStatusCode = <T>(payload: ApiResponsePayload<T>): number => {
  if (payload.statusCode !== 500) {
    return payload.statusCode;
  }
  return payload.error?.statusCode ?? 500;
};

const resolveMessage = <T>(payload: ApiResponsePayload<T>): string | undefined => {
  if (payload.message) {
    return payload.message;
  }
  if (payload.error instanceof Error) {
    return payload.error.message;
  }
  return payload.error?.message;
};

const sendResponse = <T>(res: Response, payload: ApiResponsePayload<T>): void => {
  const statusCode = resolveStatusCode(payload);
  const message = resolveMessage(payload);

  res.status(statusCode).json({
    success: payload.success,
    message,
    data: payload.data,
    error: payload.error,
  });
};

export default sendResponse;
