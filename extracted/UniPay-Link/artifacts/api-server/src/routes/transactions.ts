import { Router } from "express";
import { db, transactionsTable } from "@workspace/db";
import { eq, and, sql } from "drizzle-orm";
import { ListTransactionsQueryParams, GetTransactionParams } from "@workspace/api-zod";
import { requireAuth } from "../middlewares/auth";

const router = Router();

function formatBRL(amount: number | string): string {
  const n = typeof amount === "string" ? parseFloat(amount) : amount;
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(n);
}

router.get("/transactions", requireAuth, async (req, res): Promise<void> => {
  const parsed = ListTransactionsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: "Parâmetros inválidos" });
    return;
  }

  const { limit = 20, offset = 0, type } = parsed.data;
  const userId = req.userId!;

  const conditions = [eq(transactionsTable.userId, userId)];
  if (type) {
    conditions.push(eq(transactionsTable.type, type));
  }

  const rows = await db.select().from(transactionsTable)
    .where(and(...conditions))
    .orderBy(sql`created_at DESC`)
    .limit(limit)
    .offset(offset);

  const countRows = await db.select({ count: sql<string>`COUNT(*)` })
    .from(transactionsTable)
    .where(and(...conditions));

  res.json({
    transactions: rows.map(t => ({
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
    total: parseInt(countRows[0]?.count ?? "0"),
  });
});

router.get("/transactions/:id", requireAuth, async (req, res): Promise<void> => {
  const parsed = GetTransactionParams.safeParse({ id: parseInt(req.params.id as string, 10) });
  if (!parsed.success) {
    res.status(400).json({ error: "ID inválido" });
    return;
  }

  const userId = req.userId!;
  const [tx] = await db.select().from(transactionsTable).where(
    and(eq(transactionsTable.id, parsed.data.id), eq(transactionsTable.userId, userId))
  ).limit(1);

  if (!tx) {
    res.status(404).json({ error: "Transação não encontrada" });
    return;
  }

  res.json({
    id: tx.id,
    type: tx.type,
    amount: parseFloat(tx.amount),
    formattedAmount: formatBRL(tx.amount),
    description: tx.description,
    counterpartyName: tx.counterpartyName,
    counterpartyKey: tx.counterpartyKey,
    status: tx.status,
    createdAt: tx.createdAt.toISOString(),
  });
});

export default router;
