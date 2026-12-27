import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { AppRole } from "../models/types.js";

export interface TokenPayload {
  userId: string;
  email: string;
  fullName: string;
  roles: AppRole[];
  isStaff: boolean;
  clientIds?: string[];
  sessionId?: string;
}

export function signToken(payload: TokenPayload, expiresInSeconds?: number): string {
  return jwt.sign(payload, env.JWT_SECRET, {
    algorithm: "HS256",
    expiresIn: (expiresInSeconds ?? env.JWT_EXPIRES_IN) as any,
  });
}

export function verifyToken(token: string): TokenPayload | null {
  try {
    return jwt.verify(token, env.JWT_SECRET, {
      algorithms: ["HS256"],
    }) as TokenPayload;
  } catch {
    return null;
  }
}
