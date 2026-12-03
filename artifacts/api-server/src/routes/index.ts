import { Router, type IRouter } from "express";
import healthRouter from "./health";
import lunotteRouter from "./lunotte";

const router: IRouter = Router();

router.use(healthRouter);
router.use(lunotteRouter);

export default router;
