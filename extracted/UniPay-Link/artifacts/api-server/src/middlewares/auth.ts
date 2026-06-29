import { type Request, type Response, type NextFunction } from "express";
import { verifyToken, COOKIE_NAME } from "../lib/jwt";

export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  const token = req.cookies?.[COOKIE_NAME];
  if (!token) {
    res.status(401).json({ error: "Não autenticado" });
    return;
  }

  const payload = verifyToken(token);
  if (!payload) {
    res.status(401).json({ error: "Token inválido ou expirado" });
    return;
  }

  req.userId = payload.userId;
  next();
}
