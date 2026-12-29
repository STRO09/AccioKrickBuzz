/**
 * Cricket, match, series, news, and rankings API endpoints.
 */
export const CRICKET_ENDPOINTS = {
  /** GET /matches or GET /matches?date=:date */
  matches: (date) => (date ? `/matches?date=${encodeURIComponent(date)}` : '/matches'),

  /** GET /matches/:id */
  matchById: (id) => `/matches/${encodeURIComponent(id)}`,

  /** GET /matches/:id/balls?since=:seq */
  matchBalls: (id, since = 0) =>
    `/matches/${encodeURIComponent(id)}/balls?since=${encodeURIComponent(since)}`,

  /** POST /matches/:id/simulate */
  matchSimulate: (id) => `/matches/${id}/simulate`,

  /** POST /matches/:id/predictions */
  matchPredictions: (id) => `/matches/${encodeURIComponent(id)}/predictions`,

  /** POST /matches/:id/predictions */
  submitPrediction: (id) =>
    `/matches/${encodeURIComponent(id)}/predictions`,

  /** GET /matches/:id/leaderboard */
  matchLeaderboard: (id) =>
    `/matches/${encodeURIComponent(id)}/leaderboard`,

  /** POST /matches/:id/chat */
  matchChat: (id) => `/matches/${encodeURIComponent(id)}/chat`,

  /** POST /matches/:id/ask */
  matchAsk: (id) => `/matches/${encodeURIComponent(id)}/ask`,

  /** GET /series */
  series: '/series',

  /** GET /news */
  news: '/news',

  /** GET /rankings */
  rankings: '/rankings',
};