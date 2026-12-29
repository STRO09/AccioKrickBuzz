"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { CalendarX2, Radio, RefreshCw } from "lucide-react";

import { cricketClientApi } from "@/api/client/cricketClientApi";
import { DateNavigator } from "./DateNavigator";
import { MatchCard } from "./MatchCard";
import { Button } from "@/components/common/button";
import { cn } from "@/lib/utils";

const STATUS_FILTERS = [
  { id: "all", label: "All" },
  { id: "live", label: "Live" },
  { id: "upcoming", label: "Upcoming" },
  { id: "completed", label: "Completed" },
];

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

export function MatchesCentre({ initialMatches = [], initialDate, todayDate }) {
  const router = useRouter();

  const [selectedDate, setSelectedDate] = useState(initialDate);
  const [matches, setMatches] = useState(initialMatches);

  const [statusFilter, setStatusFilter] = useState("all");
  const [seriesFilter, setSeriesFilter] = useState("all");

  const [loadingDate, setLoadingDate] = useState(false);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);

  const latestRequest = useRef(0);
  const inFlight = useRef(false);

  /**
   * Fetch matches for a selected date.
   *
   * Silent refreshes preserve previously loaded data if the
   * request fails. Explicit date changes clear stale match data.
   */
  const fetchMatchesForDate = useCallback(
    async (dateISO, { silent = false } = {}) => {
      // A poll never overlaps a running request. A date change always goes through.
      if (silent && inFlight.current) return;

      const requestId = ++latestRequest.current;
      inFlight.current = true;

      if (!silent) {
        setLoadingDate(true);
        setError(null);
        setMatches([]);
      }

      try {
        const response = await cricketClientApi.getMatches(dateISO);
        const payload = requireApiData(response, "GET /matches");
        const nextMatches = unwrapList(payload, "matches");

        if (requestId !== latestRequest.current) return; // stale

        setMatches(nextMatches);
        setError(null);
        setLastUpdated(new Date());
      } catch (err) {
        if (requestId !== latestRequest.current) return;
        setError(err.message || "Unable to load matches. Please try again.");
      } finally {
        if (requestId === latestRequest.current) {
          inFlight.current = false;
          setLoadingDate(false);
        }
      }
    },
    [],
  );

  /**
   * Change the selected match date.
   */
  const handleSelectDate = useCallback(
    (dateISO) => {
      setSelectedDate(dateISO);

      router.replace(dateISO === todayDate ? "/" : `/?date=${dateISO}`, {
        scroll: false,
      });

      fetchMatchesForDate(dateISO);
    },
    [router, todayDate, fetchMatchesForDate],
  );

  /**
   * Refresh aggregated match scores every five seconds.
   */
  useEffect(() => {
    const intervalId = setInterval(() => {
      fetchMatchesForDate(selectedDate, { silent: true });
    }, 5000);

    return () => clearInterval(intervalId);
  }, [selectedDate, fetchMatchesForDate]);

  /**
   * Extract unique series names from the available matches.
   */
  const seriesList = useMemo(() => {
    const unique = new Set();

    for (const match of matches) {
      if (match.series) {
        unique.add(match.series);
      }
    }

    return ["all", ...Array.from(unique)];
  }, [matches]);

  /**
   * Apply status and series filters.
   */
  const filteredMatches = useMemo(() => {
    return matches.filter((match) => {
      if (statusFilter !== "all" && match.status !== statusFilter) {
        return false;
      }

      if (seriesFilter !== "all" && match.series !== seriesFilter) {
        return false;
      }

      return true;
    });
  }, [matches, statusFilter, seriesFilter]);

  /**
   * Group matches by their current status.
   */
  const grouped = useMemo(() => {
    const live = filteredMatches.filter((match) => match.status === "live");

    const upcoming = filteredMatches.filter(
      (match) => match.status === "upcoming",
    );

    const completed = filteredMatches.filter(
      (match) => match.status === "completed",
    );

    return [
      { key: "live", title: "Live Matches", items: live },
      { key: "upcoming", title: "Upcoming", items: upcoming },
      { key: "completed", title: "Completed", items: completed },
    ].filter((group) => group.items.length > 0);
  }, [filteredMatches]);

  return (
    <div className="mx-auto max-w-7xl space-y-5 px-4 py-5 sm:px-6 lg:px-8">
      {/* Match Centre Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Live Cricket Match Centre
          </h1>

          <p className="mt-1 text-sm text-muted-foreground">
            Real-time scores, ball-by-ball scorecards, and match insights — open
            to every fan.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5 rounded-md border border-border bg-background px-2.5 py-1">
            <RefreshCw className="h-3 w-3 text-primary" aria-hidden="true" />

            <span>
              Auto-refresh 5s
              {lastUpdated
                ? ` · ${lastUpdated.toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                    second: "2-digit",
                  })}`
                : ""}
            </span>
          </span>
        </div>
      </div>

      {/* API Refresh Error */}
      {error && matches.length > 0 && (
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-lg border border-destructive/30 bg-destructive/5 p-3 sm:flex-row sm:items-center sm:justify-between"
        >
          <p className="text-sm text-destructive">
            Unable to refresh match data. Showing the last successfully loaded
            scores. {error}
          </p>

          <Button
            type="button"
            variant="outline"
            onClick={() => fetchMatchesForDate(selectedDate, { silent: true })}
          >
            Retry
          </Button>
        </div>
      )}

      {/* Date Navigation */}
      <DateNavigator
        selectedDate={selectedDate}
        todayDate={todayDate}
        onSelectDate={handleSelectDate}
        loading={loadingDate}
      />

      {/* Status and Series Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="tablist"
          aria-label="Filter matches by status"
          className="no-scrollbar flex items-center gap-1.5 overflow-x-auto"
        >
          {STATUS_FILTERS.map((tab) => {
            const count =
              tab.id === "all"
                ? matches.length
                : matches.filter((match) => match.status === tab.id).length;

            const active = statusFilter === tab.id;

            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setStatusFilter(tab.id)}
                className={cn(
                  "inline-flex h-9 shrink-0 items-center gap-1.5 rounded-md border px-3 text-xs font-medium transition-colors sm:text-sm",
                  active
                    ? "border-primary bg-primary text-white"
                    : "border-border bg-background text-foreground hover:bg-surface/60",
                )}
              >
                <span>{tab.label}</span>

                <span
                  className={cn(
                    "rounded-sm px-1.5 py-0.5 font-mono text-[11px] tabular-nums",
                    active
                      ? "bg-white/20 text-white"
                      : "bg-surface text-muted-foreground",
                  )}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {seriesList.length > 2 && (
          <div className="flex items-center gap-2">
            <label
              htmlFor="series-filter"
              className="text-xs font-medium text-muted-foreground"
            >
              Series:
            </label>

            <select
              id="series-filter"
              value={seriesFilter}
              onChange={(e) => setSeriesFilter(e.target.value)}
              className="h-9 rounded-md border border-border bg-background px-2.5 text-xs text-foreground outline-none focus:ring-2 focus:ring-primary sm:text-sm"
            >
              {seriesList.map((series) => (
                <option key={series} value={series}>
                  {series === "all" ? "All Competitions" : series}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Match Listings */}
      {error && matches.length === 0 ? (
        <div
          role="alert"
          className="flex flex-col items-center justify-center rounded-xl border border-destructive/30 bg-background px-6 py-12 text-center"
        >
          <h2 className="text-lg font-semibold text-foreground">
            Unable to load matches
          </h2>

          <p className="mt-2 max-w-md text-sm text-muted-foreground">{error}</p>

          <Button
            type="button"
            onClick={() => fetchMatchesForDate(selectedDate)}
            disabled={loadingDate}
            className="mt-5"
          >
            {loadingDate ? "Retrying..." : "Try again"}
          </Button>
        </div>
      ) : loadingDate ? (
        <div className="flex justify-center py-12">
          <p className="text-sm text-muted-foreground">Loading matches...</p>
        </div>
      ) : grouped.length > 0 ? (
        <div className="space-y-6">
          {grouped.map((group) => (
            <section key={group.key} aria-labelledby={`heading-${group.key}`}>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {group.items.map((match) => (
                  <MatchCard key={match._id} match={match} />
                ))}
              </div>
            </section>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-xl border border-border bg-background px-6 py-12 text-center shadow-sm">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-surface text-primary">
            <CalendarX2 className="h-6 w-6" aria-hidden="true" />
          </div>

          <h2 className="mt-4 text-lg font-semibold text-foreground">
            No matches scheduled for {selectedDate}
          </h2>

          <p className="mt-1 max-w-md text-sm text-muted-foreground">
            There are no fixtures matching your current date or status filter.
            Jump back to today's slate or open the always-live Demo match.
          </p>

          <div className="mt-5 flex flex-wrap justify-center gap-3">
            {selectedDate !== todayDate && (
              <Button type="button" onClick={() => handleSelectDate(todayDate)}>
                Jump to Today
              </Button>
            )}

            {statusFilter !== "all" && (
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setStatusFilter("all");
                  setSeriesFilter("all");
                }}
              >
                Reset filters
              </Button>
            )}

            <Link
              href="/matches/demo"
              className="inline-flex h-10 items-center gap-2 rounded-md border border-destructive/40 bg-destructive/10 px-4 text-sm font-medium text-destructive hover:bg-destructive/15"
            >
              <Radio className="h-4 w-4" aria-hidden="true" />
              Watch Live Demo
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
