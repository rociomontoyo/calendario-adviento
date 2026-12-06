import { Router, type IRouter } from "express";
import commentsRouter from "./comments";
import healthRouter from "./health";

const router: IRouter = Router();

router.use(healthRouter);
router.use(commentsRouter);

export default router;
