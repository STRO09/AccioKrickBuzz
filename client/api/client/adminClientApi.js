import { apiClient } from "../clientMiddleware";
import { ADMIN_ENDPOINTS } from "../endpoints/adminEndpoints";
import { CRICKET_ENDPOINTS } from "../endpoints/cricketEndpoints";

/**
 * Admin browser API operations for Matches, Teams, Players, and Simulator.
 */
export const adminClientApi = {
  // Matches
  listMatches: () => apiClient.get(ADMIN_ENDPOINTS.matches),
  createMatch: (payload) => apiClient.post(ADMIN_ENDPOINTS.matches, payload),
  updateMatch: (id, payload) => apiClient.patch(ADMIN_ENDPOINTS.matchById(id), payload),
  deleteMatch: (id) => apiClient.delete(ADMIN_ENDPOINTS.matchById(id)),
  simulateMatch: (id, action) =>
    apiClient.post(CRICKET_ENDPOINTS.matchSimulate(id), { action }),

  // Teams
  listTeams: () => apiClient.get(ADMIN_ENDPOINTS.teams),
  createTeam: (payload) => apiClient.post(ADMIN_ENDPOINTS.teams, payload),
  updateTeam: (id, payload) => apiClient.patch(ADMIN_ENDPOINTS.teamById(id), payload),
  deleteTeam: (id) => apiClient.delete(ADMIN_ENDPOINTS.teamById(id)),

  // Players
  listPlayers: (filters) => apiClient.get(ADMIN_ENDPOINTS.players(filters)),
  createPlayer: (teamId, payload) =>
    apiClient.post(ADMIN_ENDPOINTS.teamPlayers(teamId), payload),
  updatePlayer: (teamId, playerId, payload) =>
    apiClient.patch(ADMIN_ENDPOINTS.teamPlayerById(teamId, playerId), payload),
  deletePlayer: (teamId, playerId) =>
    apiClient.delete(ADMIN_ENDPOINTS.teamPlayerById(teamId, playerId)),
};
