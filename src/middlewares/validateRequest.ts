import type { Request, Response, NextFunction } from "express";
import type { ZodType } from "zod";
import sendResponse from "../utils/sendReponse";

type RequestValidationSchema = {
  body?: ZodType;
  query?: ZodType;
  params?: ZodType;
};

export const validateRequest = (schemas: RequestValidationSchema) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (schemas.body) {
        req.body = await schemas.body.parseAsync(req.body);
      }
      if (schemas.query) {
        req.query = (await schemas.query.parseAsync(req.query)) as any;
      }
      if (schemas.params) {
        req.params = (await schemas.params.parseAsync(req.params)) as any;
      }
      next();
    } catch (error: any) {
      if (error?.issues) {
        const formattedErrors = error.issues.map((issue: any) => ({
          field: String(issue.path[issue.path.length - 1] ?? ""),
          message: issue.message,
        }));
        sendResponse(res, {
          statusCode: 400,
          success: false,
          message: "Validation Error",
          error: formattedErrors,
        });
        return;
      }

      sendResponse(res, {
        statusCode: 400,
        success: false,
        message: error?.message || "Validation Error",
        error: error,
      });
    }
  };
};
