import { apiServer } from "../serverMiddleware";
import { CRICKET_ENDPOINTS } from "../endpoints/cricketEndpoints";

/**
 * Cricket-related server API operations.
 */
export const cricketServerApi = {
  /** GET /matches?date=:date */
  getMatches: (date) =>
    apiServer.get(CRICKET_ENDPOINTS.matches(date), {
      revalidate: 5,
    }),

  /** GET /matches/:id */
  getMatch: (id) =>
    apiServer.get(CRICKET_ENDPOINTS.matchById(id), {
      revalidate: 0,
    }),

  /** GET /matches/:id/balls?since=:seq */
  getMatchBalls: (id, since = 0) =>
    apiServer.get(CRICKET_ENDPOINTS.matchBalls(id, since), {
      revalidate: 0,
    }),

  /** GET /matches/:id/predictions */
  getPredictions: (id) =>
    apiServer.get(CRICKET_ENDPOINTS.matchPredictions(id), {
      revalidate: 0,
    }),

  /** GET /matches/:id/leaderboard */
  getLeaderboard: (id) =>
    apiServer.get(CRICKET_ENDPOINTS.matchLeaderboard(id), {
      revalidate: 5,
    }),

  /** GET /matches/:id/chat */
  getChatMessages: (id) =>
    apiServer.get(CRICKET_ENDPOINTS.matchChat(id), {
      revalidate: 0,
    }),

  /** GET /series */
  getSeries: () =>
    apiServer.get(CRICKET_ENDPOINTS.series, {
      revalidate: 30,
    }),

  /** GET /news */
  getNews: () =>
    apiServer.get(CRICKET_ENDPOINTS.news, {
      revalidate: 30,
    }),

  /** GET /rankings */
  getRankings: () =>
    apiServer.get(CRICKET_ENDPOINTS.rankings, {
      revalidate: 60,
    }),
};