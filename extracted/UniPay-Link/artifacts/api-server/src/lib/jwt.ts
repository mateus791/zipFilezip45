import jwt from "jsonwebtoken";

const SECRET = process.env.SESSION_SECRET ?? "univelpay-jwt-secret-change-in-production";
const COOKIE_NAME = "uvp_token";
const ADMIN_COOKIE_NAME = "uvp_admin_token";
const EXPIRES_IN = "7d";

export interface JwtPayload {
  userId: number;
}

export interface AdminJwtPayload {
  userId: number;
  isAdmin: true;
}

export function signToken(payload: JwtPayload): string {
  return jwt.sign(payload, SECRET, { expiresIn: EXPIRES_IN });
}

export function signAdminToken(payload: AdminJwtPayload): string {
  return jwt.sign(payload, SECRET, { expiresIn: EXPIRES_IN });
}

export function verifyToken(token: string): JwtPayload | null {
  try {
    return jwt.verify(token, SECRET) as JwtPayload;
  } catch {
    return null;
  }
}

export function verifyAdminToken(token: string): AdminJwtPayload | null {
  try {
    const payload = jwt.verify(token, SECRET) as AdminJwtPayload;
    if (!payload.isAdmin) return null;
    return payload;
  } catch {
    return null;
  }
}

export { COOKIE_NAME, ADMIN_COOKIE_NAME };
