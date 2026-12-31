import express from "express";
import matchController from "../controllers/match.controller.js";
import predictionController from "../controllers/prediction.controller.js";
import chatController from "../controllers/chat.controller.js";
import validate from "../middleware/validation.middleware.js";
import policies from "../middleware/rate-limit/policies.js";
import { sendMessageSchema } from "../validators/chat.validator.js";
import { predictionSchema } from "../validators/prediction.validator.js";
import {
    authenticate,
    authorize,
} from "../middleware/auth.middleware.js";

const router = express.Router();

/** GET /matches */
router.get("/", matchController.list);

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

/** GET /matches/:id/leaderboard */
router.get("/:id/leaderboard", predictionController.leaderboard);

/** GET /matches/:id/predictions */
router.get(
    "/:id/predictions",
    authenticate,
    authorize("fan"),
    validate(predictionSchema),
    predictionController.mine,
);

/** POST /matches/:id/predictions */
router.post(
    "/:id/predictions",
    authenticate,
    authorize("fan"),
    predictionController.create,
);

/** GET /:id/chat */
router.get(
    "/:id/chat",
    chatController.history
);

/** POST /:id/chat */
router.post(
    "/:id/chat",
    authenticate,
    authorize("fan", "admin"),
    policies.chat(),
    validate(sendMessageSchema),
    chatController.create
);

export default router;