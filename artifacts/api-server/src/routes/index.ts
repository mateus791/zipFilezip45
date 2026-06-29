import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import accountRouter from "./account";
import pixRouter from "./pix";
import transactionsRouter from "./transactions";
import profileRouter from "./profile";
import adminRouter from "./admin";
import kycRouter from "./kyc";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(accountRouter);
router.use(pixRouter);
router.use(transactionsRouter);
router.use(profileRouter);
router.use(adminRouter);
router.use(kycRouter);

export default router;
