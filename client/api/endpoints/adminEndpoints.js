/**
 * Admin CRUD API endpoints.
 */
export const ADMIN_ENDPOINTS = {
  matches: "/admin/matches",
  matchById: (id) => `/admin/matches/${encodeURIComponent(id)}`,

  teams: "/admin/teams",
  teamById: (id) => `/admin/teams/${encodeURIComponent(id)}`,

  players: ({ teamId, role } = {}) => {
    const params = new URLSearchParams();
    if (teamId) params.set("teamId", teamId);
    if (role) params.set("role", role);
    const qs = params.toString();
    return qs ? `/admin/players?${qs}` : "/admin/players";
  },
  teamPlayers: (teamId) => `/admin/teams/${encodeURIComponent(teamId)}/players`,
  teamPlayerById: (teamId, playerId) =>
    `/admin/teams/${encodeURIComponent(teamId)}/players/${encodeURIComponent(playerId)}`,
};
