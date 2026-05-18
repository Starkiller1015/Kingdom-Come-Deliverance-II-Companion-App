import { pgTable, serial, text, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const diceTable = pgTable("dice", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  rarity: text("rarity").notNull(),
  effects: jsonb("effects").$type<string[]>().notNull().default([]),
  obtainedFrom: text("obtained_from"),
  imageUrl: text("image_url"),
  faces: jsonb("faces").$type<number[]>().notNull().default([]),
});

export const insertDieSchema = createInsertSchema(diceTable).omit({ id: true });
export type InsertDie = z.infer<typeof insertDieSchema>;
export type Die = typeof diceTable.$inferSelect;
