import express from "express";
import matchController from "../controllers/match.controller.js";
import predictionController from "../controllers/prediction.controller.js";
import {
    authenticate,
    authorize,
} from "../middleware/auth.middleware.js";

const router = express.Router();

/** GET /matches */
router.get("/", matchController.list);

/** GET /matches/:id/leaderboard */
router.get("/:id/leaderboard", predictionController.leaderboard);

/** GET /matches/:id/predictions */
router.get(
    "/:id/predictions",
    authenticate,
    authorize("fan"),
    predictionController.mine,
);

/** POST /matches/:id/predictions */
router.post(
    "/:id/predictions",
    authenticate,
    authorize("fan"),
    predictionController.create,
);

/** GET /matches/:id/balls */
router.get("/:id/balls", matchController.balls);

/** GET /matches/:id */
router.get("/:id", matchController.getById);

/** POST /matches/:id/simulate */
router.post(
    "/:id/simulate",
    authenticate,
    authorize("admin"),
    matchController.simulate,
);

export default router;