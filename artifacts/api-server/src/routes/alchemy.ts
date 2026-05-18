import { Router } from "express";
import { db } from "@workspace/db";
import { potionsTable, ingredientsTable } from "@workspace/db";
import { ilike, and, eq, sql } from "drizzle-orm";

const router = Router();

router.get("/potions", async (req, res) => {
  try {
    const { search, difficulty, effect } = req.query as Record<string, string>;
    let rows = await db.select().from(potionsTable);
    if (search) {
      rows = rows.filter((p) => p.name.toLowerCase().includes(search.toLowerCase()));
    }
    if (difficulty) {
      rows = rows.filter((p) => p.difficulty.toLowerCase() === difficulty.toLowerCase());
    }
    if (effect) {
      rows = rows.filter((p) =>
        (p.effects as string[]).some((e) => e.toLowerCase().includes(effect.toLowerCase()))
      );
    }
    res.json(rows);
  } catch (err) {
    req.log.error({ err }, "Error listing potions");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/potions/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid id" });
    const [row] = await db.select().from(potionsTable).where(eq(potionsTable.id, id));
    if (!row) return res.status(404).json({ error: "Not found" });
    res.json(row);
  } catch (err) {
    req.log.error({ err }, "Error getting potion");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/ingredients", async (req, res) => {
  try {
    const { search } = req.query as Record<string, string>;
    let rows = await db.select().from(ingredientsTable);
    if (search) {
      rows = rows.filter((i) => i.name.toLowerCase().includes(search.toLowerCase()));
    }
    res.json(rows);
  } catch (err) {
    req.log.error({ err }, "Error listing ingredients");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/stats", async (req, res) => {
  try {
    const potions = await db.select().from(potionsTable);
    const ingredients = await db.select().from(ingredientsTable);
    const byDifficulty: Record<string, number> = {};
    for (const p of potions) {
      byDifficulty[p.difficulty] = (byDifficulty[p.difficulty] || 0) + 1;
    }
    res.json({
      totalPotions: potions.length,
      byDifficulty,
      totalIngredients: ingredients.length,
    });
  } catch (err) {
    req.log.error({ err }, "Error getting alchemy stats");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
