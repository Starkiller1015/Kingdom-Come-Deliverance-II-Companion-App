import { Router } from "express";
import { db } from "@workspace/db";
import { npcsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

router.get("/", async (req, res) => {
  try {
    const { search, location, role } = req.query as Record<string, string>;
    let rows = await db.select().from(npcsTable);
    if (search) rows = rows.filter((n) => n.name.toLowerCase().includes(search.toLowerCase()) || n.role.toLowerCase().includes(search.toLowerCase()));
    if (location) rows = rows.filter((n) => n.location.toLowerCase().includes(location.toLowerCase()));
    if (role) rows = rows.filter((n) => n.role.toLowerCase().includes(role.toLowerCase()));
    res.json(rows);
  } catch (err) {
    req.log.error({ err }, "Error listing NPCs");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid id" });
    const [row] = await db.select().from(npcsTable).where(eq(npcsTable.id, id));
    if (!row) return res.status(404).json({ error: "Not found" });
    res.json(row);
  } catch (err) {
    req.log.error({ err }, "Error getting NPC");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
