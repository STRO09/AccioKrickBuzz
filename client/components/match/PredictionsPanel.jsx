"use client";

import { useCallback, useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Lock,
  Trophy,
} from "lucide-react";
import { Button } from "@/components/common/button";
import { cricketClientApi } from "@/api/client/cricketClientApi";
import { useAuth } from "@/providers/auth-provider";
import { CollapsibleSection } from "./CollapsibleSection";
import { DURATION, EASE_OUT } from "./motion";
import { cn } from "@/lib/utils";

const BUCKETS = [
  { id: "0-5", label: "0–5", hint: "Tight over" },
  { id: "6-10", label: "6–10", hint: "Steady scoring" },
  { id: "11+", label: "11+", hint: "Big over" },
];

/**
 * Extract the backend payload from the standardized API response.
 */
function unwrapApiResponse(response, operation) {
  if (!response) {
    throw new Error(`${operation}: No response received.`);
  }

  if (response.error || response.data?.success === false) {
    throw new Error(
      response.error || response.data?.message || "Request failed.",
    );
  }

  if (response.data == null) {
    throw new Error(`${operation}: Empty API response.`);
  }

  return response.data.data ?? response.data;
}

/**
 * Get the current over number (1-based).
 */
function getCurrentOver(state) {
  return Math.floor((state?.legalBalls ?? 0) / 6) + 1;
}

/**
 * Check whether the current over has started.
 */
function hasOverStarted(state) {
  return (state?.deliveriesInOver ?? 0) > 0;
}

/**
 * Get the next over accepting predictions.
 */
function getNextPredictableOver(state) {
  return getCurrentOver(state) + Number(hasOverStarted(state));
}

export function PredictionsPanel({
  match,
  initialLeaderboard = [],
  predictionsByOver: controlledPredictions,
  onPredictionSaved,
  collapsible = true,
  hideHeader = false,
  className,
}) {
  const { isAuthenticated, requireAuth } = useAuth();
  const reduce = useReducedMotion();
  const [collapsed, setCollapsed] = useState(false);
  const [tab, setTab] = useState("predict"); // "predict" | "leaderboard"
  const [internalPredictions, setInternalPredictions] = useState({});
  const predictionsByOver = controlledPredictions ?? internalPredictions;
  const [submittingBucket, setSubmittingBucket] = useState(null);
  const [error, setError] = useState("");
  const [leaderboard, setLeaderboard] = useState(
    Array.isArray(initialLeaderboard) ? initialLeaderboard : [],
  );

  const [leaderboardLoading, setLeaderboardLoading] = useState(false);
  const [leaderboardError, setLeaderboardError] = useState("");

  const state = match?.state;
  const isLive = match?.status === "live";

  const currentOver = getCurrentOver(state);
  const currentOverStarted = hasOverStarted(state);

  const nextOpenOver = getNextPredictableOver(state);

  const canPredict = isLive && nextOpenOver <= 20;

  const gameNo = match?.gameNo ?? 1;
  const innings = state?.innings ?? 1;

  /**
   * Include gameNo because the demo match loops forever.
   * The same innings and over numbers can occur in later games.
   */
  const overKey = `${gameNo}-${innings}-${nextOpenOver}`;

  const selectedPrediction = predictionsByOver[overKey] ?? null;

  const currentOverKey = `${gameNo}-${innings}-${currentOver}`;

  const currentOverPrediction = predictionsByOver[currentOverKey] ?? null;

  const submitBucket = (bucketId) => {
    const matchTitle = `${match?.teamA?.shortName || "Team A"} vs ${match?.teamB?.shortName || "Team B"}`;
    requireAuth({
      reason: `Sign in to predict Over ${nextOpenOver} runs (${bucketId}) and earn leaderboard points.`,
      matchContext: matchTitle,
      onAuthenticated: () => {
        void executeSubmit(bucketId);
      },
    });
  };

  const executeSubmit = async (bucketId) => {
    setError("");
    setSubmittingBucket(bucketId);

    try {
      const payload = {
        innings,
        over: nextOpenOver,
        bucket: bucketId,
      };

      const response = await cricketClientApi.submitPrediction(
        match._id,
        payload,
      );

      const result = unwrapApiResponse(
        response,
        "POST /matches/:id/predictions",
      );

      const prediction = result.prediction ?? result;

      const savedEntry = {
        over: prediction.over,
        bucket: prediction.bucket,
        status: "Locked in",
        points: prediction.points ?? null,
      };

      if (onPredictionSaved) {
        onPredictionSaved(overKey, savedEntry);
      } else {
        setInternalPredictions((previous) => ({
          ...previous,
          [overKey]: savedEntry,
        }));
      }
    } catch (err) {
      setError(err.message || "Unable to submit prediction.");
    } finally {
      setSubmittingBucket(null);
    }
  };

  /**
   * Fetch leaderboard standings for this match.
   */
  const fetchLeaderboard = useCallback(async () => {
    setLeaderboardLoading(true);

    try {
      const response = await cricketClientApi.getLeaderboard(match._id);

      const payload = unwrapApiResponse(
        response,
        "GET /matches/:id/leaderboard",
      );

      setLeaderboard(payload.leaderboard ?? []);
      setLeaderboardError("");
    } catch (err) {
      setLeaderboardError(err.message);
    } finally {
      setLeaderboardLoading(false);
    }
  }, [match?._id]);

  /**
   * Refresh leaderboard standings while the leaderboard tab is open.
   */
  useEffect(() => {
    if (tab !== "leaderboard" || !match?._id) return;

    fetchLeaderboard();

    const intervalId = setInterval(fetchLeaderboard, 10000);

    return () => clearInterval(intervalId);
  }, [tab, fetchLeaderboard]);

  /**
   * Restore the authenticated user's predictions for the current game.
   */
  useEffect(() => {
    if (!isAuthenticated || !match?._id) return;

    let active = true;

    async function loadPredictions() {
      try {
        const response = await cricketClientApi.getPredictions(match._id);

        const payload = unwrapApiResponse(
          response,
          "GET /matches/:id/predictions",
        );

        if (!active) return;

        const restored = {};

        for (const prediction of payload.predictions ?? []) {
          const key = `${gameNo}-${prediction.innings}-${prediction.over}`;

          restored[key] = {
            over: prediction.over,
            bucket: prediction.bucket,
            status: "Locked in",
            points: prediction.points,
          };
        }

        if (onPredictionSaved) {
          Object.entries(restored).forEach(([key, entry]) => {
            onPredictionSaved(key, entry);
          });
        } else {
          setInternalPredictions((previous) => ({
            ...previous,
            ...restored,
          }));
        }
      } catch (err) {
        if (active) {
          setError(err.message);
        }
      }
    }

    loadPredictions();

    return () => {
      active = false;
    };
  }, [isAuthenticated, match?._id, gameNo, onPredictionSaved]);

  return (
    <section
      aria-label="Over predictions"
      className={cn(
        "flex flex-col rounded-xl border border-border bg-background shadow-sm",
        className,
      )}
    >
      {!hideHeader && (
        <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-3">
          <div className="min-w-0">
            <h2 className="text-base font-semibold text-foreground">
              Predictions
            </h2>
            <p className="text-xs text-muted-foreground">
              {canPredict
                ? `Next open: Over ${nextOpenOver}`
                : isLive
                  ? "Final over in progress"
                  : "Available during live play"}
            </p>
          </div>

          {collapsible && (
            <button
              type="button"
              onClick={() => setCollapsed((v) => !v)}
              aria-expanded={!collapsed}
              aria-label={
                collapsed ? "Expand predictions" : "Minimize predictions"
              }
              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-border bg-background text-muted-foreground transition-colors hover:bg-surface hover:text-foreground"
            >
              {collapsed ? (
                <ChevronDown className="h-4 w-4" />
              ) : (
                <ChevronUp className="h-4 w-4" />
              )}
            </button>
          )}
        </div>
      )}

      <CollapsibleSection open={!collapsed}>
        <div className="space-y-4 p-4">
          {/* Predict vs Leaderboard switcher */}
          <div
            role="tablist"
            aria-label="Predictions view"
            className="grid grid-cols-2 rounded-md border border-border bg-surface/40 p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={tab === "predict"}
              onClick={() => setTab("predict")}
              className={cn(
                "relative rounded-sm py-1.5 text-xs font-medium transition-colors",
                tab === "predict"
                  ? "text-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {tab === "predict" && (
                <motion.span
                  layoutId="predictions-tab"
                  className="absolute inset-0 rounded-sm bg-background shadow-sm"
                  transition={{ duration: DURATION.normal, ease: EASE_OUT }}
                  aria-hidden="true"
                />
              )}
              <span className="relative z-10">Next Over</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === "leaderboard"}
              onClick={() => setTab("leaderboard")}
              className={cn(
                "relative inline-flex items-center justify-center gap-1 rounded-sm py-1.5 text-xs font-medium transition-colors",
                tab === "leaderboard"
                  ? "text-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {tab === "leaderboard" && (
                <motion.span
                  layoutId="predictions-tab"
                  className="absolute inset-0 rounded-sm bg-background shadow-sm"
                  transition={{ duration: DURATION.normal, ease: EASE_OUT }}
                  aria-hidden="true"
                />
              )}
              <Trophy className="relative z-10 h-3.5 w-3.5 text-warning" aria-hidden="true" />
              <span className="relative z-10">Standings</span>
            </button>
          </div>

          {tab === "predict" ? (
            <div className="space-y-3">
              {/* Current Over Lock Notice */}
              {isLive && currentOverStarted && (
                <div className="flex items-center justify-between gap-2 rounded-md border border-border bg-surface/45 px-3 py-2 text-xs">
                  <span className="flex items-center gap-1.5 font-medium text-muted-foreground">
                    <Lock
                      className="h-3.5 w-3.5 text-warning"
                      aria-hidden="true"
                    />
                    Over {currentOver} locked (in progress)
                  </span>
                  {currentOverPrediction && (
                    <span className="rounded-sm bg-background px-1.5 py-0.5 font-mono font-semibold text-primary">
                      {currentOverPrediction.bucket}
                    </span>
                  )}
                </div>
              )}

              {/* Next Over Prediction Box */}
              {canPredict ? (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold text-foreground">
                      Over {nextOpenOver} Runs
                    </p>
                    <span className="text-[11px] text-muted-foreground">
                      Locks at ball 1
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    {BUCKETS.map((bucket) => {
                      const isSelected =
                        selectedPrediction?.bucket === bucket.id;
                      const isBusy = submittingBucket === bucket.id;
                      return (
                        <button
                          key={bucket.id}
                          type="button"
                          disabled={
                            Boolean(submittingBucket) ||
                            Boolean(selectedPrediction)
                          }
                          aria-pressed={isSelected}
                          onClick={() => submitBucket(bucket.id)}
                          className={cn(
                            "flex flex-col items-center justify-center rounded-lg border px-2 py-2.5 text-center transition-colors focus-visible:outline-2 focus-visible:outline-primary",
                            isSelected
                              ? "border-primary bg-primary text-white shadow-sm"
                              : "border-border bg-background text-foreground hover:border-primary/50 hover:bg-surface/50",
                          )}
                        >
                          <span className="font-mono text-sm font-bold">
                            {isBusy ? "..." : bucket.label}
                          </span>
                          <span
                            className={cn(
                              "mt-0.5 text-[10px]",
                              isSelected
                                ? "text-white/85"
                                : "text-muted-foreground",
                            )}
                          >
                            {bucket.hint}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {selectedPrediction ? (
                    <div className="flex items-center justify-between rounded-md border border-success/30 bg-success/10 px-3 py-2 text-xs text-success">
                      <span className="flex items-center gap-1.5 font-medium">
                        <CheckCircle2
                          className="h-3.5 w-3.5"
                          aria-hidden="true"
                        />
                        Picked <strong>{selectedPrediction.bucket}</strong> for
                        Over {selectedPrediction.over}
                      </span>
                      <span className="font-semibold">
                        {selectedPrediction.points != null
                          ? `+${selectedPrediction.points} pts`
                          : "Pending"}
                      </span>
                    </div>
                  ) : !isAuthenticated ? (
                    <p className="text-xs text-muted-foreground">
                      Tap a bucket to sign in and lock your Over {nextOpenOver}{" "}
                      pick.
                    </p>
                  ) : (
                    <p className="text-xs text-muted-foreground">
                      Select a run bucket before Over {nextOpenOver} starts.
                    </p>
                  )}

                  {error && (
                    <p role="alert" className="text-xs text-destructive">
                      {error}
                    </p>
                  )}
                </div>
              ) : (
                <div className="rounded-lg border border-dashed border-border p-4 text-center text-xs text-muted-foreground">
                  {isLive
                    ? "All overs in this innings have started — check standings while the finish plays out."
                    : "Over predictions open once the match is live."}
                </div>
              )}

              <Button
                type="button"
                variant="outline"
                size="sm"
                className="w-full"
                onClick={() => setTab("leaderboard")}
              >
                <Trophy
                  className="h-3.5 w-3.5 text-warning"
                  aria-hidden="true"
                />
                View Match Leaderboard
              </Button>
            </div>
          ) : (
            <div className="space-y-2">
              {leaderboardLoading && leaderboard.length === 0 ? (
                <div className="space-y-2 py-2" aria-busy="true" aria-label="Loading standings">
                  {[0, 1, 2].map((row) => (
                    <div
                      key={row}
                      className="flex items-center justify-between gap-3 rounded-md border border-border/70 px-3 py-2"
                    >
                      <span className="h-3 w-6 rounded-sm bg-surface" />
                      <span className="h-3 flex-1 rounded-sm bg-surface" />
                      <span className="h-3 w-8 rounded-sm bg-surface" />
                    </div>
                  ))}
                </div>
              ) : leaderboardError && leaderboard.length === 0 ? (
                <div className="space-y-3 py-5 text-center">
                  <p role="alert" className="text-xs text-destructive">
                    {leaderboardError}
                  </p>

                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={fetchLeaderboard}
                  >
                    Retry
                  </Button>
                </div>
              ) : leaderboard.length === 0 ? (
                <p className="py-6 text-center text-xs text-muted-foreground">
                  No scored predictions yet. Make your picks and climb the
                  leaderboard!
                </p>
              ) : (
                <>
                  {leaderboardError && (
                    <p role="status" className="text-xs text-warning">
                      Unable to refresh standings. Showing previous results.
                    </p>
                  )}

                  <div className="overflow-hidden rounded-lg border border-border">
                    <table className="w-full text-left text-xs">
                      <thead className="border-b border-border bg-surface/40 text-muted-foreground">
                        <tr>
                          <th className="px-3 py-2 font-medium">#</th>
                          <th className="px-2 py-2 font-medium">Fan</th>
                          <th className="px-3 py-2 text-right font-medium">
                            Pts
                          </th>
                        </tr>
                      </thead>

                      <tbody>
                        {leaderboard.map((row) => (
                          <tr
                            key={row.userId}
                            className="border-b border-border/70 last:border-b-0"
                          >
                            <td className="px-3 py-2 font-mono font-semibold text-muted-foreground">
                              {row.rank}
                            </td>

                            <td className="px-2 py-2 font-medium text-foreground">
                              {row.name}
                            </td>

                            <td className="px-3 py-2 text-right font-mono font-bold tabular-nums text-primary">
                              <motion.span
                                key={row.points}
                                className="inline-block"
                                initial={{ opacity: 0.5, y: reduce ? 0 : 3 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: DURATION.fast, ease: EASE_OUT }}
                              >
                                {row.points}
                              </motion.span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </CollapsibleSection>
    </section>
  );
}
