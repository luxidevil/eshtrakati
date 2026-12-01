import { pgTable, text, serial, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const activationCodesTable = pgTable("activation_codes", {
  id: serial("id").primaryKey(),
  code: text("code").notNull().unique(),
  plan: text("plan").notNull(),
  isUsed: boolean("is_used").notNull().default(false),
  usedByEmail: text("used_by_email"),
  usedAt: timestamp("used_at"),
  expiresAt: timestamp("expires_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertActivationCodeSchema = createInsertSchema(activationCodesTable).omit({ id: true, createdAt: true });
export type InsertActivationCode = z.infer<typeof insertActivationCodeSchema>;
export type ActivationCode = typeof activationCodesTable.$inferSelect;
