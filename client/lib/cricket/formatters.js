/**
 * Cricket formatting & date helpers.
 * Keeps scoreboard, ball notation, and date navigation consistent.
 */

export function legalBallsToOvers(legalBalls = 0) {
  const safe = Math.max(0, Number(legalBalls) || 0);
  const completedOvers = Math.floor(safe / 6);
  const ballsInOver = safe % 6;
  return `${completedOvers}.${ballsInOver}`;
}

export function formatRunRate(runs = 0, legalBalls = 0) {
  if (!legalBalls || legalBalls <= 0) return "0.00";
  return ((runs * 6) / legalBalls).toFixed(2);
}

export function formatRequiredRunRate(target, runs = 0, legalBalls = 0, maxOvers = 20) {
  if (target == null) return null;
  const runsNeeded = Math.max(0, target - runs);
  const ballsRemaining = Math.max(0, maxOvers * 6 - legalBalls);
  if (runsNeeded === 0) return "0.00";
  if (ballsRemaining === 0) return "—";
  return ((runsNeeded * 6) / ballsRemaining).toFixed(2);
}

export function formatStrikeRate(runs = 0, balls = 0) {
  if (!balls || balls <= 0) return "0.0";
  return ((runs * 100) / balls).toFixed(1);
}

export function formatEconomy(runs = 0, legalBalls = 0) {
  if (!legalBalls || legalBalls <= 0) return "0.00";
  return ((runs * 6) / legalBalls).toFixed(2);
}

/**
 * Formats a delivery object into a compact cricket notation badge.
 * @returns {{ label: string, tone: "dot" | "run" | "boundary" | "six" | "wicket" | "extra" }}
 */
export function formatBallOutcome(ball) {
  if (!ball) return { label: "·", tone: "dot" };
  if (ball.wicket) {
    const extraPrefix =
      ball.extraType === "no_ball" ? "NB+" : ball.extraType === "wide" ? "WD+" : "";
    return { label: `${extraPrefix}W`, tone: "wicket" };
  }
  if (ball.extraType === "wide") {
    const total = (ball.extraRuns ?? 1);
    return { label: total > 1 ? `${total}WD` : "WD", tone: "extra" };
  }
  if (ball.extraType === "no_ball") {
    const bat = ball.runsBat ?? 0;
    return { label: bat > 0 ? `${bat}NB` : "NB", tone: "extra" };
  }
  const runs = ball.runsBat ?? 0;
  if (runs === 0) return { label: "0", tone: "dot" };
  if (runs === 4) return { label: "4", tone: "boundary" };
  if (runs === 6) return { label: "6", tone: "six" };
  return { label: String(runs), tone: "run" };
}

export function formatDismissalText(wicket, bowlerName) {
  if (!wicket) return "not out";
  const type = wicket.type;
  if (type === "bowled") return bowlerName ? `b ${bowlerName}` : "bowled";
  if (type === "caught") return bowlerName ? `c & b ${bowlerName}` : "caught";
  if (type === "lbw") return bowlerName ? `lbw b ${bowlerName}` : "lbw";
  if (type === "stumped") return bowlerName ? `st b ${bowlerName}` : "stumped";
  if (type === "run_out") return "run out";
  return type;
}

export function toISODate(dateInput = new Date()) {
  const d = dateInput instanceof Date ? dateInput : new Date(dateInput);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function shiftISODate(isoDate, deltaDays) {
  const [y, m, d] = isoDate.split("-").map(Number);
  const dt = new Date(y, m - 1, d + deltaDays);
  return toISODate(dt);
}

export function buildDateWindow(centerISO, radius = 3) {
  const dates = [];
  for (let i = -radius; i <= radius; i += 1) {
    dates.push(shiftISODate(centerISO, i));
  }
  return dates;
}

export function formatDateParts(isoDate, todayISO) {
  const [y, m, d] = isoDate.split("-").map(Number);
  const dateObj = new Date(y, m - 1, d);
  const isToday = isoDate === todayISO;
  const isYesterday = isoDate === shiftISODate(todayISO, -1);
  const isTomorrow = isoDate === shiftISODate(todayISO, 1);

  const weekday = isToday
    ? "Today"
    : isYesterday
      ? "Yest"
      : isTomorrow
        ? "Tmrw"
        : dateObj.toLocaleDateString("en-US", { weekday: "short" });

  const dayNum = String(d);
  const month = dateObj.toLocaleDateString("en-US", { month: "short" });
  return { weekday, dayNum, month, isToday };
}

export function formatMatchTime(dateStr) {
  if (!dateStr) return "TBD";
  const dt = new Date(dateStr);
  if (Number.isNaN(dt.getTime())) return "TBD";
  return dt.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
}

export function formatChatTimestamp(dateStr) {
  if (!dateStr) return "";
  const dt = new Date(dateStr);
  if (Number.isNaN(dt.getTime())) return "";
  return dt.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });
}
