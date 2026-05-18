import { Router } from "express";
import { db } from "@workspace/db";
import { notesTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";

const router = Router();

router.get("/", async (req, res) => {
  try {
    const { entityType, entityId } = req.query as Record<string, string>;
    let rows = await db.select().from(notesTable).orderBy(notesTable.createdAt);
    if (entityType) rows = rows.filter((n) => n.entityType === entityType);
    if (entityId) rows = rows.filter((n) => n.entityId === parseInt(entityId));
    res.json(rows.map((r) => ({
      ...r,
      createdAt: r.createdAt.toISOString(),
      updatedAt: r.updatedAt ? r.updatedAt.toISOString() : null,
    })));
  } catch (err) {
    req.log.error({ err }, "Error listing notes");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/", async (req, res) => {
  try {
    const { entityType, entityId, content } = req.body;
    if (!entityType || entityId == null || !content) {
      return res.status(400).json({ error: "entityType, entityId, content required" });
    }
    const [row] = await db.insert(notesTable).values({ entityType, entityId, content }).returning();
    res.status(201).json({
      ...row,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt ? row.updatedAt.toISOString() : null,
    });
  } catch (err) {
    req.log.error({ err }, "Error creating note");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid id" });
    const { content } = req.body;
    if (!content) return res.status(400).json({ error: "content required" });
    const [row] = await db.update(notesTable).set({ content, updatedAt: new Date() }).where(eq(notesTable.id, id)).returning();
    if (!row) return res.status(404).json({ error: "Not found" });
    res.json({
      ...row,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt ? row.updatedAt.toISOString() : null,
    });
  } catch (err) {
    req.log.error({ err }, "Error updating note");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid id" });
    await db.delete(notesTable).where(eq(notesTable.id, id));
    res.status(204).send();
  } catch (err) {
    req.log.error({ err }, "Error deleting note");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
