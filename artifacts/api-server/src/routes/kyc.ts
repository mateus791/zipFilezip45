import { Router } from "express";
import { db, usersTable, kycDocumentsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireAuth } from "../middlewares/auth";

const router = Router();

router.get("/kyc/status", requireAuth, async (req, res): Promise<void> => {
  const userId = req.userId!;
  const [user] = await db.select({
    kycStatus: usersTable.kycStatus,
    kycRejectionReason: usersTable.kycRejectionReason,
  }).from(usersTable).where(eq(usersTable.id, userId)).limit(1);

  if (!user) {
    res.status(404).json({ error: "Usuário não encontrado" });
    return;
  }

  const [doc] = await db.select({
    id: kycDocumentsTable.id,
    submittedAt: kycDocumentsTable.submittedAt,
  }).from(kycDocumentsTable).where(eq(kycDocumentsTable.userId, userId)).limit(1);

  res.json({
    kycStatus: user.kycStatus,
    kycRejectionReason: user.kycRejectionReason,
    submittedAt: doc?.submittedAt?.toISOString() ?? null,
  });
});

router.post("/kyc/submit", requireAuth, async (req, res): Promise<void> => {
  const userId = req.userId!;

  const [user] = await db.select({ kycStatus: usersTable.kycStatus }).from(usersTable).where(eq(usersTable.id, userId)).limit(1);
  if (!user) {
    res.status(404).json({ error: "Usuário não encontrado" });
    return;
  }

  if (user.kycStatus === "approved") {
    res.status(400).json({ error: "KYC já aprovado" });
    return;
  }

  const { frontDocData, backDocData, selfieData } = req.body as {
    frontDocData?: string;
    backDocData?: string;
    selfieData?: string;
  };

  if (!frontDocData || !backDocData || !selfieData) {
    res.status(400).json({ error: "Envie todos os documentos: frente, verso e selfie" });
    return;
  }

  const MAX_SIZE = 5 * 1024 * 1024;
  if (frontDocData.length > MAX_SIZE || backDocData.length > MAX_SIZE || selfieData.length > MAX_SIZE) {
    res.status(400).json({ error: "Imagem muito grande. Máximo 4MB por arquivo." });
    return;
  }

  const existing = await db.select({ id: kycDocumentsTable.id }).from(kycDocumentsTable).where(eq(kycDocumentsTable.userId, userId)).limit(1);
  if (existing.length > 0) {
    await db.update(kycDocumentsTable).set({
      frontDocData,
      backDocData,
      selfieData,
      submittedAt: new Date(),
      reviewedAt: null,
      reviewedBy: null,
    }).where(eq(kycDocumentsTable.userId, userId));
  } else {
    await db.insert(kycDocumentsTable).values({
      userId,
      frontDocData,
      backDocData,
      selfieData,
    });
  }

  await db.update(usersTable).set({
    kycStatus: "pending",
    kycRejectionReason: null,
  }).where(eq(usersTable.id, userId));

  res.json({ success: true, kycStatus: "pending" });
});

export default router;
