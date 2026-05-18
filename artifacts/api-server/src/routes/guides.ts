import { Router } from "express";
import { db } from "@workspace/db";
import { guidesTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

router.get("/", async (req, res) => {
  try {
    const { search, category, difficulty } = req.query as Record<string, string>;
    let rows = await db.select().from(guidesTable);
    if (search) rows = rows.filter((g) => g.title.toLowerCase().includes(search.toLowerCase()) || (g.summary ?? "").toLowerCase().includes(search.toLowerCase()));
    if (category) rows = rows.filter((g) => g.category.toLowerCase() === category.toLowerCase());
    if (difficulty) rows = rows.filter((g) => g.difficulty.toLowerCase() === difficulty.toLowerCase());
    res.json(rows);
  } catch (err) {
    req.log.error({ err }, "Error listing guides");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid id" });
    const [row] = await db.select().from(guidesTable).where(eq(guidesTable.id, id));
    if (!row) return res.status(404).json({ error: "Not found" });
    res.json(row);
  } catch (err) {
    req.log.error({ err }, "Error getting guide");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
