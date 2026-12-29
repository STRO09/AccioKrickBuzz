import adminService from "../services/admin.service.js";
import { success } from "../utils/response.js";
import asyncHandler from "../utils/asyncHandler.js";

class AdminController {
  // Matches
  listMatches = asyncHandler(async (req, res) => {
    const matches = await adminService.listMatches();
    return success(res, {
      message: "Matches fetched successfully.",
      data: { matches },
    });
  });

  createMatch = asyncHandler(async (req, res) => {
    const match = await adminService.createMatch(req.body);
    return success(res, {
      statusCode: 201,
      message: "Match created successfully.",
      data: { match },
    });
  });

  updateMatch = asyncHandler(async (req, res) => {
    const match = await adminService.updateMatch(req.params.id, req.body);
    return success(res, {
      message: "Match updated successfully.",
      data: { match },
    });
  });

  deleteMatch = asyncHandler(async (req, res) => {
    const deleted = await adminService.deleteMatch(req.params.id);
    return success(res, {
      message: "Match deleted successfully.",
      data: deleted,
    });
  });

  // Teams
  listTeams = asyncHandler(async (req, res) => {
    const teams = await adminService.listTeams();
    return success(res, {
      message: "Teams fetched successfully.",
      data: { teams },
    });
  });

  createTeam = asyncHandler(async (req, res) => {
    const team = await adminService.createTeam(req.body);
    return success(res, {
      statusCode: 201,
      message: "Team created successfully.",
      data: { team },
    });
  });

  updateTeam = asyncHandler(async (req, res) => {
    const team = await adminService.updateTeam(req.params.id, req.body);
    return success(res, {
      message: "Team updated successfully.",
      data: { team },
    });
  });

  deleteTeam = asyncHandler(async (req, res) => {
    const deleted = await adminService.deleteTeam(req.params.id);
    return success(res, {
      message: "Team deleted successfully.",
      data: deleted,
    });
  });

  // Players
  listPlayers = asyncHandler(async (req, res) => {
    const players = await adminService.listPlayers({
      teamId: req.query.teamId || undefined,
      role: req.query.role || undefined,
    });
    return success(res, {
      message: "Players fetched successfully.",
      data: { players },
    });
  });

  addPlayer = asyncHandler(async (req, res) => {
    const player = await adminService.addPlayer(req.params.teamId, req.body);
    return success(res, {
      statusCode: 201,
      message: "Player added successfully.",
      data: { player },
    });
  });

  updatePlayer = asyncHandler(async (req, res) => {
    const player = await adminService.updatePlayer(
      req.params.teamId,
      req.params.playerId,
      req.body,
    );
    return success(res, {
      message: "Player updated successfully.",
      data: { player },
    });
  });

  deletePlayer = asyncHandler(async (req, res) => {
    const deleted = await adminService.deletePlayer(
      req.params.teamId,
      req.params.playerId,
    );
    return success(res, {
      message: "Player deleted successfully.",
      data: deleted,
    });
  });
}

export default new AdminController();
