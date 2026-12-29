import ApiError from "./ApiError.js";

/**
 * Convert a duration such as `15m`, `2d`, or `1h` into milliseconds.
 *
 * @param {string} value
 * Duration expression.
 *
 * @returns {number}
 * Duration in milliseconds.
 */
export function parseDuration(value) {
  const match = /^(\d+)(s|m|h|d)$/.exec(value);

  if (!match) {
    throw new Error(`Invalid duration: ${value}`);
  }

  const amount = Number(match[1]);

  const units = {
    s: 1000,
    m: 60 * 1000,
    h: 60 * 60 * 1000,
    d: 24 * 60 * 60 * 1000,
  };

  return amount * units[match[2]];
}

/**
 * Format a duration in milliseconds into a human-readable string.
 *
 * @param {number} milliseconds
 * Duration in milliseconds.
 *
 * @returns {string}
 * Human-readable duration.
 */
export function formatDuration(milliseconds) {
  if (!Number.isFinite(milliseconds) || milliseconds < 0) {
    throw new Error("Duration must be a non-negative finite number.");
  }

  const seconds = Math.floor(milliseconds / 1000);

  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainingSeconds = seconds % 60;

  const parts = [];

  if (days) {
    parts.push(`${days}d`);
  }

  if (hours) {
    parts.push(`${hours}h`);
  }

  if (minutes) {
    parts.push(`${minutes}m`);
  }

  if (remainingSeconds || parts.length === 0) {
    parts.push(`${remainingSeconds}s`);
  }

  return parts.join(" ");
}


/**
 * Convert a UTC calendar date into a MongoDB date range.
 *
 * @param {string} date YYYY-MM-DD
 * @returns {{ $gte: Date, $lt: Date }}
 */
export function getScheduledAtRange(date) {
  if (
    typeof date !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(date)
  ) {
    throw new ApiError({
      statusCode: 400,
      message: "Invalid date. Expected YYYY-MM-DD.",
    });
  }

  const start = new Date(`${date}T00:00:00.000Z`);

  // Reject impossible dates like 2026-02-30.
  if (
    Number.isNaN(start.getTime()) ||
    start.toISOString().slice(0, 10) !== date
  ) {
    throw new ApiError({
      statusCode: 400,
      message: "Invalid calendar date.",
    });
  }

  const end = new Date(start);
  end.setUTCDate(end.getUTCDate() + 1);

  return {
    $gte: start,
    $lt: end,
  };
}
