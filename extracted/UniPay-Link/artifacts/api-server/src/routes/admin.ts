import { Router } from "express";
import bcrypt from "bcryptjs";
import { db, usersTable, transactionsTable } from "@workspace/db";
import { eq, ilike, or, sql, desc } from "drizzle-orm";
import { signAdminToken, ADMIN_COOKIE_NAME } from "../lib/jwt";
import { requireAdmin } from "../middlewares/admin";

const router = Router();

const ADMIN_COOKIE_OPTS = {
  httpOnly: true,
  maxAge: 7 * 24 * 60 * 60 * 1000,
  sameSite: "lax" as const,
  secure: false,
};

function formatBRL(amount: string | number): string {
  const n = typeof amount === "string" ? parseFloat(amount) : amount;
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(n);
}

function safeUser(u: typeof usersTable.$inferSelect) {
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    cpf: u.cpf,
    phone: u.phone,
    balance: parseFloat(u.balance),
    formattedBalance: formatBRL(u.balance),
    isAdmin: u.isAdmin,
    createdAt: u.createdAt.toISOString(),
    updatedAt: u.updatedAt.toISOString(),
  };
}

router.post("/admin/auth/login", async (req, res): Promise<void> => {
  const { email, password } = req.body as { email?: string; password?: string };
  if (!email || !password) {
    res.status(400).json({ error: "Dados inválidos" });
    return;
  }

  const [user] = await db.select().from(usersTable).where(eq(usersTable.email, email)).limit(1);
  if (!user || !user.isAdmin) {
    res.status(401).json({ error: "Credenciais inválidas ou sem permissão de administrador" });
    return;
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    res.status(401).json({ error: "Credenciais inválidas ou sem permissão de administrador" });
    return;
  }

  const token = signAdminToken({ userId: user.id, isAdmin: true });
  res.cookie(ADMIN_COOKIE_NAME, token, ADMIN_COOKIE_OPTS);
  res.json({ admin: safeUser(user) });
});

router.post("/admin/auth/logout", (_req, res): void => {
  res.clearCookie(ADMIN_COOKIE_NAME, { httpOnly: true, sameSite: "lax" });
  res.json({ success: true });
});

router.get("/admin/auth/me", requireAdmin, async (req, res): Promise<void> => {
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, req.adminUserId!)).limit(1);
  if (!user) {
    res.status(401).json({ error: "Administrador não encontrado" });
    return;
  }
  res.json({ admin: safeUser(user) });
});

router.get("/admin/stats", requireAdmin, async (_req, res): Promise<void> => {
  const [userCount] = await db.select({ count: sql<string>`COUNT(*)` }).from(usersTable);
  const [txCount] = await db.select({ count: sql<string>`COUNT(*)` }).from(transactionsTable);
  const [volume] = await db.select({ total: sql<string>`COALESCE(SUM(amount), 0)` }).from(transactionsTable).where(eq(transactionsTable.type, "credit"));

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const [newToday] = await db.select({ count: sql<string>`COUNT(*)` })
    .from(usersTable)
    .where(sql`created_at >= ${today.toISOString()}`);

  res.json({
    totalUsers: parseInt(userCount?.count ?? "0"),
    totalTransactions: parseInt(txCount?.count ?? "0"),
    totalVolume: parseFloat(volume?.total ?? "0"),
    formattedVolume: formatBRL(volume?.total ?? "0"),
    newUsersToday: parseInt(newToday?.count ?? "0"),
  });
});

router.get("/admin/users", requireAdmin, async (req, res): Promise<void> => {
  const q = typeof req.query.q === "string" ? req.query.q.trim() : "";
  const limitRaw = parseInt(req.query.limit as string ?? "50", 10);
  const offsetRaw = parseInt(req.query.offset as string ?? "0", 10);
  const limit = isNaN(limitRaw) ? 50 : Math.min(limitRaw, 100);
  const offset = isNaN(offsetRaw) ? 0 : offsetRaw;

  const where = q
    ? or(
        ilike(usersTable.name, `%${q}%`),
        ilike(usersTable.email, `%${q}%`),
        ilike(usersTable.cpf, `%${q}%`),
      )
    : undefined;

  const rows = await db.select().from(usersTable)
    .where(where)
    .orderBy(desc(usersTable.createdAt))
    .limit(limit)
    .offset(offset);

  const [countRow] = await db.select({ count: sql<string>`COUNT(*)` }).from(usersTable).where(where);

  res.json({
    users: rows.map(safeUser),
    total: parseInt(countRow?.count ?? "0"),
  });
});

router.get("/admin/users/:id", requireAdmin, async (req, res): Promise<void> => {
  const id = parseInt(req.params["id"] as string, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "ID inválido" });
    return;
  }

  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, id)).limit(1);
  if (!user) {
    res.status(404).json({ error: "Usuário não encontrado" });
    return;
  }

  const transactions = await db.select().from(transactionsTable)
    .where(eq(transactionsTable.userId, id))
    .orderBy(desc(transactionsTable.createdAt))
    .limit(50);

  res.json({
    user: safeUser(user),
    transactions: transactions.map(t => ({
      id: t.id,
      type: t.type,
      amount: parseFloat(t.amount),
      formattedAmount: formatBRL(t.amount),
      description: t.description,
      counterpartyName: t.counterpartyName,
      counterpartyKey: t.counterpartyKey,
      status: t.status,
      createdAt: t.createdAt.toISOString(),
    })),
  });
});

interface UpdateUserBody {
  name?: string;
  email?: string;
  cpf?: string | null;
  phone?: string | null;
  balance?: number;
  isAdmin?: boolean;
}

router.put("/admin/users/:id", requireAdmin, async (req, res): Promise<void> => {
  const id = parseInt(req.params["id"] as string, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "ID inválido" });
    return;
  }

  const body = req.body as UpdateUserBody;
  const { balance, name, email, cpf, phone, isAdmin } = body;

  const updates: Record<string, unknown> = {};
  if (name !== undefined) updates.name = name;
  if (email !== undefined) updates.email = email;
  if (cpf !== undefined) updates.cpf = cpf;
  if (phone !== undefined) updates.phone = phone;
  if (isAdmin !== undefined) updates.isAdmin = isAdmin;
  if (balance !== undefined) updates.balance = Number(balance).toFixed(2);

  if (Object.keys(updates).length === 0) {
    res.status(400).json({ error: "Nenhum campo para atualizar" });
    return;
  }

  if (email) {
    const existing = await db.select({ id: usersTable.id })
      .from(usersTable)
      .where(eq(usersTable.email, email))
      .limit(1);
    if (existing.length > 0 && existing[0]!.id !== id) {
      res.status(409).json({ error: "Email já cadastrado por outro usuário" });
      return;
    }
  }

  const [updated] = await db.update(usersTable).set(updates).where(eq(usersTable.id, id)).returning();
  if (!updated) {
    res.status(404).json({ error: "Usuário não encontrado" });
    return;
  }

  res.json({ user: safeUser(updated) });
});

router.delete("/admin/users/:id", requireAdmin, async (req, res): Promise<void> => {
  const id = parseInt(req.params["id"] as string, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "ID inválido" });
    return;
  }

  const [deleted] = await db.delete(usersTable).where(eq(usersTable.id, id)).returning({ id: usersTable.id });
  if (!deleted) {
    res.status(404).json({ error: "Usuário não encontrado" });
    return;
  }

  res.json({ success: true });
});

export default router;
