import { pgTable, text, serial, timestamp, numeric, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const pixChargesTable = pgTable("pix_charges", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  amount: numeric("amount", { precision: 12, scale: 2 }).notNull(),
  description: text("description"),
  pixCode: text("pix_code").notNull(),
  qrCodeText: text("qr_code_text").notNull(),
  status: text("status", { enum: ["pending", "paid", "expired"] }).notNull().default("pending"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertPixChargeSchema = createInsertSchema(pixChargesTable).omit({ id: true, createdAt: true });
export type InsertPixCharge = z.infer<typeof insertPixChargeSchema>;
export type PixCharge = typeof pixChargesTable.$inferSelect;
