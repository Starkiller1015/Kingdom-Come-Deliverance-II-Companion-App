import { pgTable, serial, text, boolean, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const npcsTable = pgTable("npcs", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  role: text("role").notNull(),
  location: text("location").notNull(),
  description: text("description"),
  quests: jsonb("quests").$type<string[]>().notNull().default([]),
  services: jsonb("services").$type<string[]>().notNull().default([]),
  imageUrl: text("image_url"),
  isShopkeeper: boolean("is_shopkeeper").notNull().default(false),
  faction: text("faction"),
});

export const insertNpcSchema = createInsertSchema(npcsTable).omit({ id: true });
export type InsertNpc = z.infer<typeof insertNpcSchema>;
export type Npc = typeof npcsTable.$inferSelect;
