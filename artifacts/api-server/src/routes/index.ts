import { Router, type IRouter } from "express";
import healthRouter from "./health";
import alchemyRouter from "./alchemy";
import horsesRouter from "./horses";
import herbsRouter from "./herbs";
import diceRouter from "./dice";
import npcsRouter from "./npcs";
import guidesRouter from "./guides";
import mapRouter from "./map";
import favoritesRouter from "./favorites";
import notesRouter from "./notes";
import searchRouter from "./search";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/alchemy", alchemyRouter);
router.use("/horses", horsesRouter);
router.use("/herbs", herbsRouter);
router.use("/dice", diceRouter);
router.use("/npcs", npcsRouter);
router.use("/guides", guidesRouter);
router.use("/map", mapRouter);
router.use("/favorites", favoritesRouter);
router.use("/notes", notesRouter);
router.use("/search", searchRouter);

export default router;
