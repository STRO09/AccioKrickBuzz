import { AppShell } from "@/components/layout/AppShell";
import { MatchesCentre } from "@/components/matches/MatchesCentre";
import { cricketServerApi } from "@/api/server/cricketServerApi";
import { toISODate } from "@/lib/cricket/formatters";

/**
 * Always render matches using fresh server-side data.
 */
export const dynamic = "force-dynamic";

/**
 * Validate an API middleware response.
 *
 * @param {Object} response Standardized API response
 * @param {string} operation API operation being performed
 * @returns {*} Response payload
 */
function requireApiData(response, operation) {
  if (!response) {
    throw new Error(`${operation}: No response received.`);
  }

  if (response.error) {
    const error = new Error(`${operation}: ${response.error}`);

    error.status = response.status ?? 0;

    throw error;
  }

  if (response.data == null) {
    throw new Error(`${operation}: Empty API response.`);
  }

  return response.data;
}

/**
 * Extract a list from supported API response structures.
 *
 * @param {*} payload API response payload
 * @param {string} key Expected list property
 * @returns {Array}
 */
function unwrapList(payload, key) {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.data?.[key])) return payload.data[key];
  if (Array.isArray(payload?.[key])) return payload[key];

  throw new Error(`Invalid API response: expected "${key}" to be an array.`);
}

export default async function MatchesPage({ searchParams }) {
  const params = await searchParams;

  const todayDate = toISODate();

  const requestedDate =
    typeof params?.date === "string" &&
      /^\d{4}-\d{2}-\d{2}$/.test(params.date)
      ? params.date
      : todayDate;

  const response = await cricketServerApi.getMatches(requestedDate);

  const payload = requireApiData(response, "GET /matches");

  const matches = unwrapList(payload, "matches");

  return (
    <AppShell>
      <MatchesCentre
        initialMatches={matches}
        initialDate={requestedDate}
        todayDate={todayDate}
      />
    </AppShell>
  );
}