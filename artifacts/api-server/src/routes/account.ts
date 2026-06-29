import { Router } from "express";
import { db, usersTable, transactionsTable } from "@workspace/db";
import { eq, and, sql } from "drizzle-orm";
import { requireAuth } from "../middlewares/auth";

const router = Router();

function formatBRL(amount: number | string): string {
  const n = typeof amount === "string" ? parseFloat(amount) : amount;
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(n);
}

router.get("/account/balance", requireAuth, async (req, res): Promise<void> => {
  const [user] = await db.select({ balance: usersTable.balance }).from(usersTable).where(eq(usersTable.id, req.userId!)).limit(1);
  if (!user) {
    res.status(404).json({ error: "Usuário não encontrado" });
    return;
  }

  res.json({
    balance: parseFloat(user.balance),
    formattedBalance: formatBRL(user.balance),
  });
});

router.get("/account/summary", requireAuth, async (req, res): Promise<void> => {
  const userId = req.userId!;

  const [user] = await db.select({ balance: usersTable.balance }).from(usersTable).where(eq(usersTable.id, userId)).limit(1);
  if (!user) {
    res.status(404).json({ error: "Usuário não encontrado" });
    return;
  }

  const creditRows = await db.select({
    total: sql<string>`COALESCE(SUM(amount), 0)`,
  }).from(transactionsTable).where(
    and(eq(transactionsTable.userId, userId), eq(transactionsTable.type, "credit"), eq(transactionsTable.status, "completed"))
  );

  const debitRows = await db.select({
    total: sql<string>`COALESCE(SUM(amount), 0)`,
  }).from(transactionsTable).where(
    and(eq(transactionsTable.userId, userId), eq(transactionsTable.type, "debit"), eq(transactionsTable.status, "completed"))
  );

  const countRows = await db.select({
    count: sql<string>`COUNT(*)`,
  }).from(transactionsTable).where(eq(transactionsTable.userId, userId));

  const recentRows = await db.select().from(transactionsTable)
    .where(eq(transactionsTable.userId, userId))
    .orderBy(sql`created_at DESC`)
    .limit(5);

  const totalIn = parseFloat(creditRows[0]?.total ?? "0");
  const totalOut = parseFloat(debitRows[0]?.total ?? "0");
  const transactionCount = parseInt(countRows[0]?.count ?? "0");

  res.json({
    balance: parseFloat(user.balance),
    formattedBalance: formatBRL(user.balance),
    totalIn,
    formattedTotalIn: formatBRL(totalIn),
    totalOut,
    formattedTotalOut: formatBRL(totalOut),
    transactionCount,
    recentTransactions: recentRows.map(t => ({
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

export default router;
