import { pgTable, text, serial, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const pixKeysTable = pgTable("pix_keys", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  keyType: text("key_type", { enum: ["cpf", "email", "phone", "random"] }).notNull(),
  keyValue: text("key_value").notNull().unique(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertPixKeySchema = createInsertSchema(pixKeysTable).omit({ id: true, createdAt: true });
export type InsertPixKey = z.infer<typeof insertPixKeySchema>;
export type PixKey = typeof pixKeysTable.$inferSelect;
