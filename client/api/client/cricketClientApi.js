import { apiClient } from "../clientMiddleware";
import { CRICKET_ENDPOINTS } from "../endpoints/cricketEndpoints";

/**
 * Cricket-related browser API operations.
 */
export const cricketClientApi = {
  /** GET /matches?date=:date */
  getMatches: (date) =>
    apiClient.get(CRICKET_ENDPOINTS.matches(date)),

  /** GET /matches/:id */
  getMatch: (id) =>
    apiClient.get(CRICKET_ENDPOINTS.matchById(id)),

  /** GET /matches/:id/balls?since=:seq */
  getMatchBalls: (id, since = 0) =>
    apiClient.get(CRICKET_ENDPOINTS.matchBalls(id, since)),

  /** POST /matches/:id/simulate */
  simulate: (id, payload) =>
    apiClient.post(CRICKET_ENDPOINTS.matchSimulate(id), payload),

  /** GET /matches/:id/predictions */
  getPredictions: (id) =>
    apiClient.get(CRICKET_ENDPOINTS.matchPredictions(id)),

  /** POST /matches/:id/predictions */
  submitPrediction: (id, payload) =>
    apiClient.post(CRICKET_ENDPOINTS.matchPredictions(id), payload),

  /** GET /matches/:id/leaderboard */
  getLeaderboard: (id) =>
    apiClient.get(CRICKET_ENDPOINTS.matchLeaderboard(id)),

  /** GET /matches/:id/chat */
  getChatMessages: (id) =>
    apiClient.get(CRICKET_ENDPOINTS.matchChat(id)),

  /** POST /matches/:id/chat */
  sendChatMessage: (id, payload) =>
    apiClient.post(CRICKET_ENDPOINTS.matchChat(id), payload),

  /** POST /matches/:id/ask */
  askMatch: (id, payload) =>
    apiClient.post(CRICKET_ENDPOINTS.matchAsk(id), payload),

  /** GET /series */
  getSeries: () =>
    apiClient.get(CRICKET_ENDPOINTS.series),

  /** GET /news */
  getNews: () =>
    apiClient.get(CRICKET_ENDPOINTS.news),

  /** GET /rankings */
  getRankings: () =>
    apiClient.get(CRICKET_ENDPOINTS.rankings),
};