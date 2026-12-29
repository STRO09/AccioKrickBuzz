import express from "express";
import adminController from "../controllers/admin.controller.js";
import { authenticate, authorize } from "../middleware/auth.middleware.js";
import validate from "../middleware/validation.middleware.js";
import {
  createMatchSchema,
  updateMatchSchema,
  createTeamSchema,
  updateTeamSchema,
  createPlayerSchema,
  updatePlayerSchema,
} from "../validators/admin.validator.js";

const router = express.Router();

router.use(authenticate, authorize("admin"));

// Matches CRUD
router.get("/matches", adminController.listMatches);
router.post("/matches", validate(createMatchSchema), adminController.createMatch);
router.patch("/matches/:id", validate(updateMatchSchema), adminController.updateMatch);
router.delete("/matches/:id", adminController.deleteMatch);

// Teams CRUD
router.get("/teams", adminController.listTeams);
router.post("/teams", validate(createTeamSchema), adminController.createTeam);
router.patch("/teams/:id", validate(updateTeamSchema), adminController.updateTeam);
router.delete("/teams/:id", adminController.deleteTeam);

// Players CRUD
router.get("/players", adminController.listPlayers);
router.post(
  "/teams/:teamId/players",
  validate(createPlayerSchema),
  adminController.addPlayer,
);
router.patch(
  "/teams/:teamId/players/:playerId",
  validate(updatePlayerSchema),
  adminController.updatePlayer,
);
router.delete("/teams/:teamId/players/:playerId", adminController.deletePlayer);

export default router;
