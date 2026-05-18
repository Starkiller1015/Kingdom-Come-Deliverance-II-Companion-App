import { pgTable, serial, text, doublePrecision } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const mapMarkersTable = pgTable("map_markers", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  category: text("category").notNull(),
  x: doublePrecision("x").notNull(),
  y: doublePrecision("y").notNull(),
  description: text("description"),
  icon: text("icon"),
  region: text("region"),
});

export const insertMapMarkerSchema = createInsertSchema(mapMarkersTable).omit({ id: true });
export type InsertMapMarker = z.infer<typeof insertMapMarkerSchema>;
export type MapMarker = typeof mapMarkersTable.$inferSelect;
