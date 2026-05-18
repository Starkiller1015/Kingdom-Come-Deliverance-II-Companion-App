import { Router } from "express";
import { db } from "@workspace/db";
import { diceTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

router.get("/", async (req, res) => {
  try {
    const { search, rarity } = req.query as Record<string, string>;
    let rows = await db.select().from(diceTable);
    if (search) rows = rows.filter((d) => d.name.toLowerCase().includes(search.toLowerCase()));
    if (rarity) rows = rows.filter((d) => d.rarity.toLowerCase() === rarity.toLowerCase());
    res.json(rows);
  } catch (err) {
    req.log.error({ err }, "Error listing dice");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid id" });
    const [row] = await db.select().from(diceTable).where(eq(diceTable.id, id));
    if (!row) return res.status(404).json({ error: "Not found" });
    res.json(row);
  } catch (err) {
    req.log.error({ err }, "Error getting die");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
