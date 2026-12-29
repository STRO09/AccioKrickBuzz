import express from "express";
import healthRouter from "./health.routes.js";
import authRouter from "./auth.routes.js";
import matchRouter from "./match.routes.js";
import adminRouter from "./admin.routes.js";

const router = express.Router();

router.use("/health", healthRouter);
router.use("/auth", authRouter);
router.use("/matches", matchRouter);
router.use("/admin", adminRouter);

export default router;