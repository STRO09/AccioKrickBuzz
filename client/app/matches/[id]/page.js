import { AppShell } from "@/components/layout/AppShell";
import { MatchCentreClient } from "@/components/match/MatchCentreClient";
import { cricketServerApi } from "@/api/server/cricketServerApi";

export const dynamic = "force-dynamic";

/**
 * Validate a standardized API middleware response.
 *
 * @param {Object} response API middleware response
 * @param {string} operation API operation
 * @returns {*} Backend response payload
 */
function requireApiData(response, operation) {
  if (!response) {
    throw new Error(`${operation}: No response received.`);
  }

  if (response.error || response.data?.success === false) {
    const error = new Error(
      `${operation}: ${response.error || response.data?.message || "Request failed."}`,
    );

    error.status = response.status ?? 0;

    throw error;
  }

  if (response.data == null) {
    throw new Error(`${operation}: Empty API response.`);
  }

  return response.data;
}

/**
 * Extract an object from the backend response envelope.
 *
 * @param {*} payload Backend response payload
 * @param {string} key Expected object property
 * @returns {Object}
 */
function unwrapItem(payload, key) {
  const item =
    payload?.data?.[key] ??
    payload?.[key] ??
    payload?.data ??
    payload;

  if (!item || typeof item !== "object" || Array.isArray(item)) {
    throw new Error(`Invalid API response: expected "${key}" to be an object.`);
  }

  return item;
}

/**
 * Extract an array from the backend response envelope.
 *
 * @param {*} payload Backend response payload
 * @param {string} key Expected array property
 * @returns {Array}
 */
function unwrapList(payload, key) {
  const list = [
    payload,
    payload?.data,
    payload?.data?.[key],
    payload?.[key],
  ].find(Array.isArray);

  if (!list) {
    throw new Error(`Invalid API response: expected "${key}" to be an array.`);
  }

  return list;
}


export default async function MatchDetailPage({ params }) {
  const { id } = await params;

  const [
    matchResult,
    ballsResult,
    leaderboardResult,
    chatResult,
  ] = await Promise.allSettled([
    cricketServerApi.getMatch(id),
    cricketServerApi.getMatchBalls(id, 0),
    cricketServerApi.getLeaderboard(id),
    cricketServerApi.getChatMessages(id),
  ]);

  // Core match data is mandatory.
  const matchPayload = requireApiData(
    matchResult.status === "fulfilled" ? matchResult.value : null,
    "GET /matches/:id",
  );

  const ballsPayload = requireApiData(
    ballsResult.status === "fulfilled" ? ballsResult.value : null,
    "GET /matches/:id/balls",
  );

  const leaderboardPayload = requireApiData(
    leaderboardResult.status === "fulfilled"
      ? leaderboardResult.value
      : null,
    "GET /matches/:id/leaderboard",
  );

  const match = unwrapItem(matchPayload, "match");
  const balls = unwrapList(ballsPayload, "balls");
  const leaderboard = unwrapList(leaderboardPayload, "leaderboard");

  // Chat is optional.
  let chatMessages = [];
  let isChatAvailable = false;

  try {
    if (chatResult.status === "fulfilled") {
      const chatPayload = requireApiData(
        chatResult.value,
        "GET /matches/:id/chat",
      );

      chatMessages = unwrapList(chatPayload, "messages");
      isChatAvailable = true;
    }
  } catch (error) {
    console.error("Chat initialization failed:", error.message);
  }

  return (
    <AppShell>
      <MatchCentreClient
        initialMatch={match}
        initialBalls={balls}
        initialLeaderboard={leaderboard}
        initialChatMessages={chatMessages}
        isChatAvailable={isChatAvailable}
      />
    </AppShell>
  );
}