"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { MapPin, Radio, Wifi, WifiOff } from "lucide-react";
import { TeamCrest } from "@/components/cricket/TeamCrest";
import { MatchMoments, MomentAccent, useMatchMoment } from "./MatchMoments";
import { DURATION, EASE_OUT, SPRING } from "./motion";
import scoreStyles from "./MatchScoreboard.module.css";
import {
  formatMatchTime,
  formatRequiredRunRate,
  formatRunRate,
  legalBallsToOvers,
} from "@/lib/cricket/formatters";
import { cn } from "@/lib/utils";

function AnimatedStat({ value, className }) {
  const reduce = useReducedMotion();
  return (
    <motion.p
      key={value}
      className={`${scoreStyles.statValue} ${className}`}
      initial={{ opacity: 0.6, y: reduce ? 0 : 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: DURATION.fast, ease: EASE_OUT }}
    >
      {value}
    </motion.p>
  );
}

export function MatchScoreboard({
  match,
  latestBall,
  connectionStatus,
  lastSeq,
  isReplaying = false,
}) {
  const reduce = useReducedMotion();
  const moment = useMatchMoment(match, latestBall, isReplaying);
  const isWicketMoment = moment?.type === "bowled" || moment?.type === "out";

  if (!match) return null;

  const {
    _id,
    teamA,
    teamB,
    status,
    series,
    matchNumber,
    venue,
    result,
    scheduledAt,
    firstInnings,
    state,
  } = match;

  const isLive = status === "live";
  const isCompleted = status === "completed";
  const isUpcoming = status === "upcoming";

  const teamsMap = {
    [String(teamA?._id)]: teamA,
    [String(teamB?._id)]: teamB,
  };

  const activeInnings = state || firstInnings;
  const battingTeam = activeInnings
    ? teamsMap[String(activeInnings.battingTeam)] || teamA
    : teamA;
  const bowlingTeam = activeInnings
    ? teamsMap[String(activeInnings.bowlingTeam)] || teamB
    : teamB;

  const crr = activeInnings
    ? formatRunRate(activeInnings.runs, activeInnings.legalBalls)
    : "0.00";

  const target = activeInnings?.target ?? null;
  const runsNeeded = target != null ? Math.max(0, target - activeInnings.runs) : null;
  const ballsRemaining =
    activeInnings != null ? Math.max(0, 120 - (activeInnings.legalBalls || 0)) : 120;
  const rrr =
    target != null && activeInnings
      ? formatRequiredRunRate(target, activeInnings.runs, activeInnings.legalBalls)
      : null;

  const situationKey = isCompleted
    ? `result-${result}`
    : target != null && runsNeeded != null
      ? `chase-${runsNeeded}-${ballsRemaining}`
      : `innings-${status}`;

  return (
    <section
      aria-label="Match scoreboard"
      className="rounded-xl border border-border bg-background p-4 shadow-sm sm:p-5"
    >
      {/* Top Meta & Connection Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/80 pb-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-xs font-semibold uppercase tracking-wide",
                isLive && "bg-destructive/15 text-destructive",
                isUpcoming && "bg-surface text-foreground",
                isCompleted && "bg-success/15 text-success",
              )}
            >
              {isLive && <Radio className="h-3.5 w-3.5" aria-hidden="true" />}
              {_id === "demo" ? "LIVE DEMO" : status.toUpperCase()}
            </span>

            <span className="text-xs font-medium text-muted-foreground sm:text-sm">
              {series || "International T20"}
              {matchNumber ? ` · ${matchNumber}` : ""}
            </span>
          </div>

          {venue && (
            <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
              <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{venue}</span>
            </p>
          )}
        </div>

        {/* Realtime Socket State */}
        {isLive && (
          <div className="flex items-center gap-2">
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium",
                connectionStatus === "live" &&
                  "border-success/30 bg-success/10 text-success",
                connectionStatus === "reconnecting" &&
                  "border-warning/30 bg-warning/10 text-warning",
                (connectionStatus === "offline" || connectionStatus === "connecting") &&
                  "border-border bg-surface/50 text-muted-foreground",
              )}
            >
              {connectionStatus === "live" ? (
                <Wifi className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>
                {connectionStatus === "live"
                  ? "Realtime WS"
                  : connectionStatus === "reconnecting"
                    ? "Reconnecting..."
                    : connectionStatus === "connecting"
                      ? "Connecting..."
                      : "Snapshot Preview"}
              </span>
              {lastSeq > 0 && (
                <span className="font-mono text-[11px] opacity-80">#{lastSeq}</span>
              )}
            </span>
          </div>
        )}
      </div>

      {/* Main Scoreboard Row */}
      {activeInnings ? (
        <div className="mt-4 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="space-y-2.5">
            {/* Active / Batting Team */}
            <div className="flex flex-wrap items-center gap-3">
              <TeamCrest shortName={battingTeam?.shortName} size="lg" />
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-lg font-bold text-foreground sm:text-xl">
                    {battingTeam?.name}
                  </h1>
                  <span className="rounded-md bg-surface px-2 py-0.5 text-[11px] font-medium text-foreground">
                    Innings {activeInnings.innings}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">
                  vs {bowlingTeam?.name}
                  {firstInnings && activeInnings.innings === 2
                    ? ` (${firstInnings.runs}/${firstInnings.wickets} in ${legalBallsToOvers(firstInnings.legalBalls)} ov)`
                    : ""}
                </p>
              </div>
            </div>

            {/* Big Score + Overs + Dedicated Moment Lane */}
            <div>
              <div className="flex flex-wrap items-baseline gap-3 font-mono tabular-nums">
                <motion.div
                  className={`${scoreStyles.scoreValue} text-3xl font-bold tracking-tight text-foreground sm:text-4xl`}
                  data-outcome={moment?.type === "bat" ? moment.outcome : undefined}
                  data-moment={moment?.type}
                  animate={{
                    y: reduce
                      ? 0
                      : moment?.type === "bat"
                        ? moment.outcome === "six"
                          ? -4
                          : -2
                        : 0,
                  }}
                  transition={SPRING}
                >
                  <AnimatePresence mode="popLayout" initial={false}>
                    <motion.span
                      key={`r-${activeInnings.runs}`}
                      className={`${scoreStyles.digit} ${scoreStyles.runs}`}
                      initial={{ y: reduce ? 0 : 8, opacity: 0 }}
                      animate={{ y: 0, opacity: isWicketMoment ? 0.45 : 1 }}
                      exit={{ y: reduce ? 0 : -8, opacity: 0 }}
                      transition={{ duration: DURATION.fast, ease: EASE_OUT }}
                    >
                      {activeInnings.runs}
                    </motion.span>
                  </AnimatePresence>
                  <span className={scoreStyles.slash}>/</span>
                  <AnimatePresence mode="popLayout" initial={false}>
                    <motion.span
                      key={`w-${activeInnings.wickets}`}
                      className={`${scoreStyles.digit} ${scoreStyles.wickets}`}
                      initial={{ y: reduce ? 0 : 6, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      exit={{ y: reduce ? 0 : -6, opacity: 0 }}
                      transition={{ duration: DURATION.fast, ease: EASE_OUT }}
                    >
                      {activeInnings.wickets}
                    </motion.span>
                  </AnimatePresence>
                  <MomentAccent moment={moment} />
                </motion.div>
                <span className="text-base font-medium text-muted-foreground sm:text-lg">
                  ({legalBallsToOvers(activeInnings.legalBalls)} / 20 ov)
                </span>
              </div>
              <MatchMoments moment={moment} />
            </div>
          </div>

          {/* Right Rate & Chase Box */}
          <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center sm:gap-3">
            <div className="rounded-lg border border-border bg-surface/40 px-3 py-2">
              <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                CRR
              </p>
              <AnimatedStat
                value={crr}
                className="font-mono text-base font-bold tabular-nums text-foreground"
              />
            </div>

            {target != null && (
              <>
                <div className="rounded-lg border border-border bg-surface/40 px-3 py-2">
                  <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                    Target
                  </p>
                  <AnimatedStat
                    value={String(target)}
                    className="font-mono text-base font-bold tabular-nums text-foreground"
                  />
                </div>

                <div className="rounded-lg border border-border bg-surface/40 px-3 py-2">
                  <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                    RRR
                  </p>
                  <AnimatedStat
                    value={rrr}
                    className="font-mono text-base font-bold tabular-nums text-primary"
                  />
                </div>
              </>
            )}
          </div>
        </div>
      ) : (
        /* Upcoming match hero */
        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <TeamCrest shortName={teamA?.shortName} size="lg" />
            <span className="text-sm font-semibold text-muted-foreground">vs</span>
            <TeamCrest shortName={teamB?.shortName} size="lg" />
            <div className="ml-1">
              <h1 className="text-lg font-bold text-foreground sm:text-xl">
                {teamA?.name} vs {teamB?.name}
              </h1>
              <p className="text-xs text-muted-foreground">
                Scheduled start: {formatMatchTime(scheduledAt)}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Match Situation Strip */}
      <div
        className={`mt-4 rounded-lg border border-border/80 bg-surface/35 px-3 py-2 text-xs font-medium sm:text-sm ${scoreStyles.situation}`}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={situationKey}
            initial={{ opacity: 0, y: reduce ? 0 : 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{
              opacity: 0,
              y: reduce ? 0 : -4,
              transition: { duration: DURATION.fast, ease: EASE_OUT },
            }}
            transition={{ duration: DURATION.normal, ease: EASE_OUT }}
          >
            {isCompleted && result ? (
              <p className="text-success">{result}</p>
            ) : target != null && runsNeeded != null ? (
              <p className="text-primary">
                {battingTeam?.name} need{" "}
                <span className="font-mono font-bold tabular-nums">{runsNeeded}</span>{" "}
                runs from{" "}
                <span className="font-mono font-bold tabular-nums">{ballsRemaining}</span>{" "}
                balls to win
              </p>
            ) : isLive ? (
              <p className="text-primary">
                1st Innings underway · {battingTeam?.name} setting the target
              </p>
            ) : (
              <p className="text-muted-foreground">
                Toss and playing XIs will update before the opening delivery.
              </p>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
