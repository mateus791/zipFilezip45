import { Router } from "express";
import { db, usersTable, transactionsTable, pixChargesTable, pixKeysTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { GeneratePixChargeBody, SendPixTransferBody, CreatePixKeyBody, DeletePixKeyParams } from "@workspace/api-zod";
import { requireAuth } from "../middlewares/auth";
import { randomUUID } from "crypto";

const router = Router();

function formatBRL(amount: number | string): string {
  const n = typeof amount === "string" ? parseFloat(amount) : amount;
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(n);
}

function generatePixCode(userId: number, amount: number, chargeId: number): string {
  const amountStr = amount.toFixed(2).replace(".", "");
  return `00020126360014BR.GOV.BCB.PIX0114UNIVELPAY${userId}52040000530398654${amountStr.padStart(10, "0")}5802BR5915UNIVELPAY USER6008BRASILIA62070503${String(chargeId).padStart(6, "0")}6304`;
}

async function checkKyc(userId: number): Promise<boolean> {
  const [user] = await db.select({ kycStatus: usersTable.kycStatus }).from(usersTable).where(eq(usersTable.id, userId)).limit(1);
  return user?.kycStatus === "approved";
}

router.post("/pix/charge", requireAuth, async (req, res): Promise<void> => {
  const userId = req.userId!;
  const kycOk = await checkKyc(userId);
  if (!kycOk) {
    res.status(403).json({ error: "KYC_REQUIRED", message: "Verificação de identidade (KYC) pendente. Acesse seu perfil para enviar os documentos." });
    return;
  }

  const parsed = GeneratePixChargeBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Dados inválidos" });
    return;
  }

  const { amount, description } = parsed.data;

  const tempId = Math.floor(Math.random() * 999999);
  const pixCode = generatePixCode(userId, amount, tempId);
  const qrCodeText = `PIX:${pixCode}:UNIVELPAY:${amount.toFixed(2)}`;

  const [charge] = await db.insert(pixChargesTable).values({
    userId,
    amount: amount.toFixed(2),
    description: description ?? null,
    pixCode,
    qrCodeText,
    status: "pending",
  }).returning();

  res.status(201).json({
    id: charge.id,
    amount: parseFloat(charge.amount),
    formattedAmount: formatBRL(charge.amount),
    description: charge.description,
    pixCode: charge.pixCode,
    qrCodeText: charge.qrCodeText,
    status: charge.status,
    createdAt: charge.createdAt.toISOString(),
  });
});

router.post("/pix/transfer", requireAuth, async (req, res): Promise<void> => {
  const senderId = req.userId!;
  const kycOk = await checkKyc(senderId);
  if (!kycOk) {
    res.status(403).json({ error: "KYC_REQUIRED", message: "Verificação de identidade (KYC) pendente. Acesse seu perfil para enviar os documentos." });
    return;
  }

  const parsed = SendPixTransferBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Dados inválidos" });
    return;
  }

  const { pixKey, amount, description } = parsed.data;

  const [sender] = await db.select().from(usersTable).where(eq(usersTable.id, senderId)).limit(1);
  if (!sender) {
    res.status(404).json({ error: "Usuário não encontrado" });
    return;
  }

  const senderBalance = parseFloat(sender.balance);
  if (senderBalance < amount) {
    res.status(400).json({ error: "Saldo insuficiente" });
    return;
  }

  const [recipientKey] = await db.select().from(pixKeysTable).where(eq(pixKeysTable.keyValue, pixKey)).limit(1);

  let recipientName = "Usuário Externo";
  let recipientId: number | null = null;

  if (recipientKey) {
    const [recipient] = await db.select().from(usersTable).where(eq(usersTable.id, recipientKey.userId)).limit(1);
    if (recipient) {
      recipientName = recipient.name;
      recipientId = recipient.id;
    }
  }

  const newSenderBalance = (senderBalance - amount).toFixed(2);
  await db.update(usersTable).set({ balance: newSenderBalance }).where(eq(usersTable.id, senderId));

  if (recipientId) {
    const [recipient] = await db.select({ balance: usersTable.balance }).from(usersTable).where(eq(usersTable.id, recipientId)).limit(1);
    if (recipient) {
      const newRecipientBalance = (parseFloat(recipient.balance) + amount).toFixed(2);
      await db.update(usersTable).set({ balance: newRecipientBalance }).where(eq(usersTable.id, recipientId));

      await db.insert(transactionsTable).values({
        userId: recipientId,
        type: "credit",
        amount: amount.toFixed(2),
        description: description ?? `PIX recebido de ${sender.name}`,
        counterpartyName: sender.name,
        counterpartyKey: pixKey,
        status: "completed",
      });
    }
  }

  const txDescription = description ?? `PIX enviado para ${recipientName}`;
  const [tx] = await db.insert(transactionsTable).values({
    userId: senderId,
    type: "debit",
    amount: amount.toFixed(2),
    description: txDescription,
    counterpartyName: recipientName,
    counterpartyKey: pixKey,
    status: "completed",
  }).returning();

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

router.get("/pix/keys", requireAuth, async (req, res): Promise<void> => {
  const keys = await db.select().from(pixKeysTable).where(eq(pixKeysTable.userId, req.userId!));
  res.json(keys.map(k => ({
    id: k.id,
    keyType: k.keyType,
    keyValue: k.keyValue,
    createdAt: k.createdAt.toISOString(),
  })));
});

router.post("/pix/keys", requireAuth, async (req, res): Promise<void> => {
  const userId = req.userId!;
  const kycOk = await checkKyc(userId);
  if (!kycOk) {
    res.status(403).json({ error: "KYC_REQUIRED", message: "Verificação de identidade (KYC) pendente." });
    return;
  }

  const parsed = CreatePixKeyBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Dados inválidos" });
    return;
  }

  const { keyType, keyValue } = parsed.data;
  const finalValue = keyType === "random" ? randomUUID() : keyValue;

  const existing = await db.select().from(pixKeysTable).where(eq(pixKeysTable.keyValue, finalValue)).limit(1);
  if (existing.length > 0) {
    res.status(409).json({ error: "Chave PIX já cadastrada" });
    return;
  }

  const [key] = await db.insert(pixKeysTable).values({
    userId,
    keyType,
    keyValue: finalValue,
  }).returning();

  res.status(201).json({
    id: key.id,
    keyType: key.keyType,
    keyValue: key.keyValue,
    createdAt: key.createdAt.toISOString(),
  });
});

router.delete("/pix/keys/:keyId", requireAuth, async (req, res): Promise<void> => {
  const parsed = DeletePixKeyParams.safeParse({ keyId: parseInt(req.params.keyId as string, 10) });
  if (!parsed.success) {
    res.status(400).json({ error: "ID inválido" });
    return;
  }

  const { keyId } = parsed.data;
  const userId = req.userId!;

  const [key] = await db.select().from(pixKeysTable).where(
    and(eq(pixKeysTable.id, keyId), eq(pixKeysTable.userId, userId))
  ).limit(1);

  if (!key) {
    res.status(404).json({ error: "Chave não encontrada" });
    return;
  }

  await db.delete(pixKeysTable).where(eq(pixKeysTable.id, keyId));
  res.json({ success: true });
});

export default router;
