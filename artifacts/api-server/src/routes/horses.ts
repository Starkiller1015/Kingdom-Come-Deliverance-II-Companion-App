import { Router } from "express";
import { db } from "@workspace/db";
import { horsesTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

router.get("/", async (req, res) => {
  try {
    const { search, minSpeed, minStamina, minCapacity, acquireMethod } = req.query as Record<string, string>;
    let rows = await db.select().from(horsesTable);
    if (search) rows = rows.filter((h) => h.name.toLowerCase().includes(search.toLowerCase()));
    if (minSpeed) rows = rows.filter((h) => h.speed >= parseInt(minSpeed));
    if (minStamina) rows = rows.filter((h) => h.stamina >= parseInt(minStamina));
    if (minCapacity) rows = rows.filter((h) => h.capacity >= parseInt(minCapacity));
    if (acquireMethod) rows = rows.filter((h) => h.acquireMethod.toLowerCase() === acquireMethod.toLowerCase());
    res.json(rows);
  } catch (err) {
    req.log.error({ err }, "Error listing horses");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid id" });
    const [row] = await db.select().from(horsesTable).where(eq(horsesTable.id, id));
    if (!row) return res.status(404).json({ error: "Not found" });
    res.json(row);
  } catch (err) {
    req.log.error({ err }, "Error getting horse");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
