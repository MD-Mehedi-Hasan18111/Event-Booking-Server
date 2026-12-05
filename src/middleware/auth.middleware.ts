import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import config from "../config";
import { AppError } from "../utils/AppError";

type AllowedRole = "attendee" | "organizer";

interface DecodedTokenPayload {
  id: number;
  role: AllowedRole;
}

const extractToken = (authorizationHeader?: string): string => {
  if (!authorizationHeader) {
    throw new AppError(401, "Unauthorized access");
  }

  const trimmedHeader = authorizationHeader.trim();
  const parts = trimmedHeader.split(/\s+/);
  const rawToken =
    parts.length === 2 && parts[0] === "Bearer" ? parts[1] : trimmedHeader;

  if (!rawToken) {
    throw new AppError(401, "Missing Token");
  }

  return rawToken;
};

const decodeJwtToken = (token: string): DecodedTokenPayload => {
  try {
    const payload = jwt.verify(token, config.jwt_secret) as Partial<DecodedTokenPayload>;
    if (!payload || !payload.id || !payload.role) {
      throw new AppError(401, "Unauthorized access");
    }
    return {
      id: Number(payload.id),
      role: payload.role,
    };
  } catch (err) {
    if (err instanceof AppError) {
      throw err;
    }
    throw new AppError(401, "Invalid Token");
  }
};

export const auth = (...allowedRoles: AllowedRole[]) => {
  return (req: Request, _res: Response, next: NextFunction): void => {
    try {
      const token = extractToken(req.headers.authorization);
      const userPayload = decodeJwtToken(token);

      if (allowedRoles.length > 0 && !allowedRoles.includes(userPayload.role)) {
        throw new AppError(403, "Forbidden access");
      }

      req.user = userPayload;
      next();
    } catch (error) {
      next(error);
    }
  };
};
