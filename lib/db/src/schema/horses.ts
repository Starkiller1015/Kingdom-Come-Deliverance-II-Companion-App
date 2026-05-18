import { pgTable, serial, text, integer, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const horsesTable = pgTable("horses", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  speed: integer("speed").notNull(),
  stamina: integer("stamina").notNull(),
  courage: integer("courage").notNull(),
  capacity: integer("capacity").notNull(),
  acquireMethod: text("acquire_method").notNull(),
  location: text("location"),
  price: integer("price"),
  coat: text("coat"),
  imageUrl: text("image_url"),
});

export const insertHorseSchema = createInsertSchema(horsesTable).omit({ id: true });
export type InsertHorse = z.infer<typeof insertHorseSchema>;
export type Horse = typeof horsesTable.$inferSelect;
