import { Router } from "express";
import { db } from "@workspace/db";
import { herbsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

router.get("/", async (req, res) => {
  try {
    const { search, region } = req.query as Record<string, string>;
    let rows = await db.select().from(herbsTable);
    if (search) rows = rows.filter((h) => h.name.toLowerCase().includes(search.toLowerCase()));
    if (region) rows = rows.filter((h) => (h.regions as string[]).some((r) => r.toLowerCase().includes(region.toLowerCase())));
    res.json(rows);
  } catch (err) {
    req.log.error({ err }, "Error listing herbs");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid id" });
    const [row] = await db.select().from(herbsTable).where(eq(herbsTable.id, id));
    if (!row) return res.status(404).json({ error: "Not found" });
    res.json(row);
  } catch (err) {
    req.log.error({ err }, "Error getting herb");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
