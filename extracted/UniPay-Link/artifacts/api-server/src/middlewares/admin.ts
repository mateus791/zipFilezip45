import { type Request, type Response, type NextFunction } from "express";
import { verifyAdminToken, ADMIN_COOKIE_NAME } from "../lib/jwt";

export function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const token = req.cookies?.[ADMIN_COOKIE_NAME];
  if (!token) {
    res.status(401).json({ error: "Acesso restrito a administradores" });
    return;
  }

  const payload = verifyAdminToken(token);
  if (!payload) {
    res.status(401).json({ error: "Token de administrador inválido ou expirado" });
    return;
  }

  req.adminUserId = payload.userId;
  next();
}
