import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import config from "../config";
import { AppError } from "../utils/AppError";

export const auth = (...requiredRoles: Array<"attendee" | "organizer">) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader) {
        throw new AppError(401, "Unauthorized access");
      }

      let token = authHeader.trim();
      if (token.startsWith("Bearer ")) {
        token = token.slice(7).trim();
      }

      if (!token) {
        throw new AppError(401, "Unauthorized access");
      }

      let decoded: any;
      try {
        decoded = jwt.verify(token, config.jwt_secret);
      } catch (err) {
        throw new AppError(401, "Unauthorized access");
      }

      if (!decoded || !decoded.id || !decoded.role) {
        throw new AppError(401, "Unauthorized access");
      }

      if (requiredRoles.length > 0 && !requiredRoles.includes(decoded.role)) {
        throw new AppError(403, "Forbidden access");
      }

      req.user = {
        id: Number(decoded.id),
        role: decoded.role,
      };

      next();
    } catch (error) {
      next(error);
    }
  };
};
