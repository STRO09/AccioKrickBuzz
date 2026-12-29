import mongoose from "mongoose";
import repositories from "../db/provider.js";
import ApiError from "../utils/ApiError.js";
import simulationService from "./simulation.service.js";

const {
  match: matchRepository,
  team: teamRepository,
  ball: ballRepository,
  prediction: predictionRepository,
  chatMessage: chatMessageRepository,
} = repositories;

class AdminService {
  // ---------------- Matches ----------------

  async listMatches() {
    return matchRepository.findAll({}, {
      populate: ["teamA", "teamB", "tossWinner"],
      sort: { updatedAt: -1 },
    });
  }

  async createMatch(payload) {
    if (String(payload.teamA) === String(payload.teamB)) {
      throw new ApiError({
        statusCode: 400,
        message: "Team A and Team B must be different teams.",
      });
    }

    const [teamA, teamB] = await Promise.all([
      teamRepository.findById(payload.teamA),
      teamRepository.findById(payload.teamB),
    ]);

    if (!teamA || !teamB) {
      throw new ApiError({
        statusCode: 404,
        message: "Selected team not found.",
      });
    }

    if (
      payload.tossWinner &&
      String(payload.tossWinner) !== String(payload.teamA) &&
      String(payload.tossWinner) !== String(payload.teamB)
    ) {
      throw new ApiError({
        statusCode: 400,
        message: "Toss winner must be one of the competing teams.",
      });
    }

    const matchId = payload._id || `match-${Date.now()}`;
    const existing = await matchRepository.findById(matchId);
    if (existing) {
      throw new ApiError({
        statusCode: 409,
        message: `Match ID "${matchId}" already exists.`,
      });
    }

    await matchRepository.create({
      ...payload,
      _id: matchId,
      scheduledAt: payload.scheduledAt ? new Date(payload.scheduledAt) : new Date(),
    });

    return matchRepository.findMatchWithTeams(matchId);
  }

  async updateMatch(matchId, payload) {
    const existing = await matchRepository.findById(matchId);
    if (!existing) {
      throw new ApiError({ statusCode: 404, message: "Match not found." });
    }

    const nextTeamA = payload.teamA ?? String(existing.teamA);
    const nextTeamB = payload.teamB ?? String(existing.teamB);

    if (String(nextTeamA) === String(nextTeamB)) {
      throw new ApiError({
        statusCode: 400,
        message: "Team A and Team B must be different teams.",
      });
    }

    if (payload.teamA || payload.teamB) {
      const [teamA, teamB] = await Promise.all([
        teamRepository.findById(nextTeamA),
        teamRepository.findById(nextTeamB),
      ]);
      if (!teamA || !teamB) {
        throw new ApiError({ statusCode: 404, message: "Selected team not found." });
      }
    }

    const nextTossWinner =
      payload.tossWinner !== undefined ? payload.tossWinner : existing.tossWinner;
    if (
      nextTossWinner &&
      String(nextTossWinner) !== String(nextTeamA) &&
      String(nextTossWinner) !== String(nextTeamB)
    ) {
      throw new ApiError({
        statusCode: 400,
        message: "Toss winner must be one of the competing teams.",
      });
    }

    const updates = { ...payload };
    if (payload.scheduledAt !== undefined) {
      updates.scheduledAt = payload.scheduledAt ? new Date(payload.scheduledAt) : null;
    }

    await matchRepository.updateById(
      matchId,
      { $set: updates },
      { runValidators: true },
    );

    return matchRepository.findMatchWithTeams(matchId);
  }

  async deleteMatch(matchId) {
    await simulationService.stop(matchId);
    const deleted = await matchRepository.deleteById(matchId);
    if (!deleted) {
      throw new ApiError({ statusCode: 404, message: "Match not found." });
    }

    await Promise.all([
      ballRepository.deleteByMatchId(matchId),
      predictionRepository.deleteByMatchId(matchId),
      chatMessageRepository.deleteMatchMessages(matchId),
    ]);

    return { _id: matchId };
  }

  // ---------------- Teams ----------------

  async listTeams() {
    return teamRepository.findAllWithPlayers();
  }

  async createTeam(payload) {
    const exists = await teamRepository.existsByShortName(payload.shortName);
    if (exists) {
      throw new ApiError({
        statusCode: 409,
        message: `Team short name "${payload.shortName}" already exists.`,
      });
    }

    const players = (payload.players || []).map((player) => ({
      ...player,
      _id: new mongoose.Types.ObjectId(),
    }));

    return teamRepository.create({
      ...payload,
      players,
    });
  }

  async updateTeam(teamId, payload) {
    const team = await teamRepository.findByIdWithPlayers(teamId);
    if (!team) {
      throw new ApiError({ statusCode: 404, message: "Team not found." });
    }

    if (payload.shortName && payload.shortName !== team.shortName) {
      const taken = await teamRepository.existsByShortName(payload.shortName);
      if (taken) {
        throw new ApiError({
          statusCode: 409,
          message: `Team short name "${payload.shortName}" already exists.`,
        });
      }
    }

    const playerIds = new Set(team.players.map((p) => String(p._id)));
    if (payload.captain && !playerIds.has(String(payload.captain))) {
      throw new ApiError({
        statusCode: 400,
        message: "Captain must belong to the team's squad.",
      });
    }
    if (payload.viceCaptain && !playerIds.has(String(payload.viceCaptain))) {
      throw new ApiError({
        statusCode: 400,
        message: "Vice-captain must belong to the team's squad.",
      });
    }

    return teamRepository.updateById(
      teamId,
      { $set: payload },
      { runValidators: true },
    );
  }

  async deleteTeam(teamId) {
    const team = await teamRepository.findById(teamId);
    if (!team) {
      throw new ApiError({ statusCode: 404, message: "Team not found." });
    }

    const inUse = await matchRepository.exists({
      $or: [{ teamA: teamId }, { teamB: teamId }, { tossWinner: teamId }],
    });
    if (inUse) {
      throw new ApiError({
        statusCode: 409,
        message: "Cannot delete team while it is assigned to existing matches.",
      });
    }

    await teamRepository.deleteById(teamId);
    return { _id: teamId };
  }

  // ---------------- Players ----------------

  async listPlayers({ teamId, role } = {}) {
    const teams = teamId
      ? [await teamRepository.findByIdWithPlayers(teamId)].filter(Boolean)
      : await teamRepository.findAllWithPlayers();

    if (teamId && teams.length === 0) {
      throw new ApiError({ statusCode: 404, message: "Team not found." });
    }

    const players = [];
    for (const team of teams) {
      const captainId = team.captain ? String(team.captain) : null;
      const viceCaptainId = team.viceCaptain ? String(team.viceCaptain) : null;

      for (const player of team.players) {
        if (role && player.role !== role) continue;
        const pObj = typeof player.toObject === "function" ? player.toObject() : player;
        const pid = String(pObj._id);
        players.push({
          ...pObj,
          teamId: String(team._id),
          teamName: team.name,
          teamShortName: team.shortName,
          isCaptain: pid === captainId,
          isViceCaptain: pid === viceCaptainId,
        });
      }
    }

    return players;
  }

  async addPlayer(teamId, payload) {
    const team = await teamRepository.findByIdWithPlayers(teamId);
    if (!team) {
      throw new ApiError({ statusCode: 404, message: "Team not found." });
    }

    const player = {
      ...payload,
      _id: new mongoose.Types.ObjectId(),
    };
    team.players.push(player);
    await team.save();

    const saved = team.players.id(player._id);
    return {
      ...saved.toObject(),
      teamId: String(team._id),
      teamName: team.name,
      teamShortName: team.shortName,
      isCaptain: false,
      isViceCaptain: false,
    };
  }

  async updatePlayer(teamId, playerId, payload) {
    const team = await teamRepository.findByIdWithPlayers(teamId);
    if (!team) {
      throw new ApiError({ statusCode: 404, message: "Team not found." });
    }

    const player = team.players.id(playerId);
    if (!player) {
      throw new ApiError({ statusCode: 404, message: "Player not found." });
    }

    const { targetTeamId, ...fields } = payload;

    if (targetTeamId && String(targetTeamId) !== String(teamId)) {
      const targetTeam = await teamRepository.findByIdWithPlayers(targetTeamId);
      if (!targetTeam) {
        throw new ApiError({ statusCode: 404, message: "Target team not found." });
      }

      const movedPlayer = {
        ...player.toObject(),
        ...fields,
      };
      player.deleteOne();
      if (String(team.captain) === String(playerId)) team.captain = null;
      if (String(team.viceCaptain) === String(playerId)) team.viceCaptain = null;
      targetTeam.players.push(movedPlayer);

      await Promise.all([team.save(), targetTeam.save()]);
      const saved = targetTeam.players.id(movedPlayer._id);
      return {
        ...saved.toObject(),
        teamId: String(targetTeam._id),
        teamName: targetTeam.name,
        teamShortName: targetTeam.shortName,
        isCaptain: false,
        isViceCaptain: false,
      };
    }

    Object.assign(player, fields);
    await team.save();

    return {
      ...player.toObject(),
      teamId: String(team._id),
      teamName: team.name,
      teamShortName: team.shortName,
      isCaptain: String(team.captain) === String(player._id),
      isViceCaptain: String(team.viceCaptain) === String(player._id),
    };
  }

  async deletePlayer(teamId, playerId) {
    const team = await teamRepository.findByIdWithPlayers(teamId);
    if (!team) {
      throw new ApiError({ statusCode: 404, message: "Team not found." });
    }

    const player = team.players.id(playerId);
    if (!player) {
      throw new ApiError({ statusCode: 404, message: "Player not found." });
    }

    player.deleteOne();
    if (String(team.captain) === String(playerId)) team.captain = null;
    if (String(team.viceCaptain) === String(playerId)) team.viceCaptain = null;
    await team.save();

    return { _id: playerId, teamId };
  }
}

export default new AdminService();
