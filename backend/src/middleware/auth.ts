import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { idSchema } from "../validation/common.schema.js";
import { JWT_ALGORITHM } from "../constants/auth.js";

export const jwtPayloadSchema = z.object({
  userId: idSchema,
  roleId: z.union([z.literal(1), z.literal(2), z.literal(3)]),
});

type JwtPayload = z.infer<typeof jwtPayloadSchema>;

export interface AuthRequest extends Request {
  user?: JwtPayload;
}

function getBearerToken(authorization: string | undefined): string | undefined {
  if (!authorization) return undefined;

  const match = authorization.match(/^Bearer\s+(\S+)$/i);

  return match?.[1];
}

function verifyToken(token: string): JwtPayload {
  const payload = jwt.verify(token, process.env.JWT_SECRET!, {
    algorithms: [JWT_ALGORITHM],
  });

  return jwtPayloadSchema.parse(payload);
}

export function requireRole(allowedRoles: number[]) {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    const token = getBearerToken(req.headers.authorization);

    if (!token) {
      return res.status(401).json({
        message: "Missing token",
      });
    }

    try {
      const payload = verifyToken(token);

      if (!allowedRoles.includes(payload.roleId)) {
        return res.status(403).json({
          message: "Forbidden",
        });
      }

      req.user = payload;
      next();
    } catch {
      return res.status(401).json({
        message: "Invalid token",
      });
    }
  };
}

export function requireUser(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) {
  const token = req.cookies?.token;

  if (typeof token !== "string" || !token) {
    return res.status(401).json({
      message: "Missing token",
    });
  }

  try {
    req.user = verifyToken(token);
    next();
  } catch {
    return res.status(401).json({
      message: "Invalid token",
    });
  }
}

export function optionalUser(
  req: AuthRequest,
  _res: Response,
  next: NextFunction,
) {
  const token = req.cookies?.token || getBearerToken(req.headers.authorization);

  if (typeof token !== "string" || !token) {
    return next();
  }

  try {
    req.user = verifyToken(token);
  } catch {
    delete req.user;
  }

  next();
}
