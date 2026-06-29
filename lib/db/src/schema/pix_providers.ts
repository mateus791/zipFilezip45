import { pgTable, text, serial, timestamp, boolean } from "drizzle-orm/pg-core";

export const pixProvidersTable = pgTable("pix_providers", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  baseUrl: text("base_url").notNull().default(""),
  clientId: text("client_id").notNull().default(""),
  clientSecret: text("client_secret").notNull().default(""),
  webhookSecret: text("webhook_secret").notNull().default(""),
  isActive: boolean("is_active").notNull().default(false),
  environment: text("environment").notNull().default("sandbox"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export type PixProvider = typeof pixProvidersTable.$inferSelect;
