import { Router } from "express";
import { db } from "@workspace/db";
import { mapMarkersTable } from "@workspace/db";

const router = Router();

router.get("/markers", async (req, res) => {
  try {
    const { category, search } = req.query as Record<string, string>;
    let rows = await db.select().from(mapMarkersTable);
    if (category) rows = rows.filter((m) => m.category.toLowerCase() === category.toLowerCase());
    if (search) rows = rows.filter((m) => m.name.toLowerCase().includes(search.toLowerCase()) || (m.description ?? "").toLowerCase().includes(search.toLowerCase()));
    res.json(rows);
  } catch (err) {
    req.log.error({ err }, "Error listing map markers");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
