import { pgTable, serial, text, integer, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const potionsTable = pgTable("potions", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  difficulty: text("difficulty").notNull(),
  effects: jsonb("effects").$type<string[]>().notNull().default([]),
  ingredients: jsonb("ingredients").$type<{ name: string; quantity: number; base: boolean }[]>().notNull().default([]),
  brewingSteps: jsonb("brewing_steps").$type<string[]>().notNull().default([]),
  imageUrl: text("image_url"),
  value: integer("value"),
  duration: text("duration"),
});

export const insertPotionSchema = createInsertSchema(potionsTable).omit({ id: true });
export type InsertPotion = z.infer<typeof insertPotionSchema>;
export type Potion = typeof potionsTable.$inferSelect;
