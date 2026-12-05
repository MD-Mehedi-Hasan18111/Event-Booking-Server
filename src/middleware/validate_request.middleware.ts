import type { Request, Response, NextFunction } from "express";
import type { ZodType } from "zod";
import sendResponse from "../utils/sendReponse";

interface ValidationSchemas {
  body?: ZodType;
  query?: ZodType;
  params?: ZodType;
}

const mapValidationIssues = (
  issues: Array<{ path: PropertyKey[]; message: string }>
) => {
  return issues.map((issue) => ({
    field: String(issue.path.at(-1) ?? ""),
    message: issue.message,
  }));
};

export const ValidateRequestChecker = (schemas: ValidationSchemas) => {
  return async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const targets: Array<keyof ValidationSchemas> = ["body", "query", "params"];

      for (const target of targets) {
        const schema = schemas[target];
        if (!schema) continue;

        const outcome = await schema.safeParseAsync(req[target]);
        if (!outcome.success) {
          sendResponse(res, {
            statusCode: 400,
            success: false,
            message: "Validation Error",
            error: mapValidationIssues(outcome.error.issues),
          });
          return;
        }

        (req as any)[target] = outcome.data;
      }

      next();
    } catch (error: any) {
      sendResponse(res, {
        statusCode: 400,
        success: false,
        message: error?.message || "Validation Error",
        error,
      });
    }
  };
};
