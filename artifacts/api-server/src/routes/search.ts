import { Router } from "express";
import { db } from "@workspace/db";
import { potionsTable, horsesTable, herbsTable, diceTable, npcsTable, guidesTable } from "@workspace/db";

const router = Router();

router.get("/", async (req, res) => {
  try {
    const { q } = req.query as Record<string, string>;
    if (!q || q.trim().length === 0) {
      return res.json({ potions: [], horses: [], herbs: [], dice: [], npcs: [], guides: [] });
    }
    const term = q.toLowerCase();
    const [potions, horses, herbs, dice, npcs, guides] = await Promise.all([
      db.select().from(potionsTable),
      db.select().from(horsesTable),
      db.select().from(herbsTable),
      db.select().from(diceTable),
      db.select().from(npcsTable),
      db.select().from(guidesTable),
    ]);
    res.json({
      potions: potions.filter((p) => p.name.toLowerCase().includes(term)).slice(0, 5),
      horses: horses.filter((h) => h.name.toLowerCase().includes(term)).slice(0, 5),
      herbs: herbs.filter((h) => h.name.toLowerCase().includes(term)).slice(0, 5),
      dice: dice.filter((d) => d.name.toLowerCase().includes(term)).slice(0, 5),
      npcs: npcs.filter((n) => n.name.toLowerCase().includes(term) || n.role.toLowerCase().includes(term)).slice(0, 5),
      guides: guides.filter((g) => g.title.toLowerCase().includes(term)).slice(0, 5),
    });
  } catch (err) {
    req.log.error({ err }, "Error performing global search");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
