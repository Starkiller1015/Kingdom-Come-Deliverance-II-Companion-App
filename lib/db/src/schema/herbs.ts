import { pgTable, serial, text, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const herbsTable = pgTable("herbs", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  locations: jsonb("locations").$type<string[]>().notNull().default([]),
  regions: jsonb("regions").$type<string[]>().notNull().default([]),
  commonUses: jsonb("common_uses").$type<string[]>().notNull().default([]),
  nearbyAlchemyBenches: jsonb("nearby_alchemy_benches").$type<string[]>().notNull().default([]),
  rarity: text("rarity"),
  imageUrl: text("image_url"),
});

export const insertHerbSchema = createInsertSchema(herbsTable).omit({ id: true });
export type InsertHerb = z.infer<typeof insertHerbSchema>;
export type Herb = typeof herbsTable.$inferSelect;
