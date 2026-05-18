import { Router } from "express";
import { db } from "@workspace/db";
import { favoritesTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

router.get("/", async (req, res) => {
  try {
    const rows = await db.select().from(favoritesTable).orderBy(favoritesTable.createdAt);
    res.json(rows.map((r) => ({ ...r, createdAt: r.createdAt.toISOString() })));
  } catch (err) {
    req.log.error({ err }, "Error listing favorites");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/", async (req, res) => {
  try {
    const { entityType, entityId, entityName } = req.body;
    if (!entityType || entityId == null || !entityName) {
      return res.status(400).json({ error: "entityType, entityId, entityName required" });
    }
    const [row] = await db.insert(favoritesTable).values({ entityType, entityId, entityName }).returning();
    res.status(201).json({ ...row, createdAt: row.createdAt.toISOString() });
  } catch (err) {
    req.log.error({ err }, "Error adding favorite");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid id" });
    await db.delete(favoritesTable).where(eq(favoritesTable.id, id));
    res.status(204).send();
  } catch (err) {
    req.log.error({ err }, "Error removing favorite");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
