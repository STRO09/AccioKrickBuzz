"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { DURATION, EASE_OUT } from "./motion";
import {
  formatBallOutcome,
  formatEconomy,
  formatStrikeRate,
  legalBallsToOvers,
} from "@/lib/cricket/formatters";
import { cn } from "@/lib/utils";

const BALL_TONE_CLASSES = {
  dot: "border-border bg-surface/50 text-muted-foreground",
  run: "border-border bg-background text-foreground",
  boundary: "border-primary bg-primary text-white",
  six: "border-success bg-success text-white",
  wicket: "border-destructive bg-destructive text-white",
  extra: "border-warning/60 bg-warning/15 text-warning",
};

export function CurrentPlayStrip({ match, balls = [] }) {
  const reduce = useReducedMotion();
  const state = match?.state;
  if (!state) return null;

  const teamsMap = {
    [String(match.teamA?._id)]: match.teamA,
    [String(match.teamB?._id)]: match.teamB,
  };
  const battingTeam = teamsMap[String(state.battingTeam)];
  const bowlingTeam = teamsMap[String(state.bowlingTeam)];

  const findPlayerName = (team, id) =>
    team?.players?.find((p) => String(p._id) === String(id))?.name || "Player";

  const strikerLine = state.batters?.find(
    (b) => String(b.id) === String(state.striker),
  );
  const nonStrikerLine = state.batters?.find(
    (b) => String(b.id) === String(state.nonStriker),
  );
  const bowlerLine = state.bowlers?.find(
    (b) => String(b.id) === String(state.bowler),
  );

  // Determine current over balls from the live ball list
  const currentOverNumber = Math.floor((state.legalBalls || 0) / 6) + 1;
  const activeOverBalls = balls.filter(
    (b) => b.innings === state.innings && b.over === currentOverNumber,
  );
  const fallbackRecentBalls =
    activeOverBalls.length > 0
      ? activeOverBalls
      : balls.filter((b) => b.innings === state.innings).slice(-6);

  return (
    <section
      aria-label="Current players and over"
      className="grid gap-3 rounded-xl border border-border bg-background p-4 shadow-sm lg:grid-cols-12"
    >
      {/* Current Batters */}
      <div className="lg:col-span-5">
        <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
          Batters
        </p>
        <div className="space-y-1.5 text-sm">
          {[
            { id: state.striker, line: strikerLine, isStriker: true },
            { id: state.nonStriker, line: nonStrikerLine, isStriker: false },
          ]
            .filter((item) => item.id)
            .map((item) => {
              const runs = item.line?.runs ?? 0;
              const faced = item.line?.balls ?? 0;
              const fours = item.line?.fours ?? 0;
              const sixes = item.line?.sixes ?? 0;
              return (
                <div
                  key={String(item.id)}
                  className={cn(
                    "flex items-center justify-between gap-2 rounded-md px-2.5 py-1.5",
                    item.isStriker ? "bg-surface/60 font-medium" : "bg-surface/20",
                  )}
                >
                  <div className="flex min-w-0 items-center gap-1.5">
                    <span className="truncate text-foreground">
                      {findPlayerName(battingTeam, item.id)}
                    </span>
                    {item.isStriker && (
                      <span className="text-primary" aria-label="On strike">
                        *
                      </span>
                    )}
                  </div>

                  <div className="flex shrink-0 items-center gap-3 font-mono text-xs tabular-nums">
                    <span className="text-sm font-bold text-foreground">
                      {runs}
                      <span className="ml-0.5 text-xs font-normal text-muted-foreground">
                        ({faced})
                      </span>
                    </span>
                    <span className="hidden text-muted-foreground sm:inline">
                      4s:{fours}
                    </span>
                    <span className="hidden text-muted-foreground sm:inline">
                      6s:{sixes}
                    </span>
                    <span className="text-muted-foreground">
                      SR {formatStrikeRate(runs, faced)}
                    </span>
                  </div>
                </div>
              );
            })}
        </div>
      </div>

      {/* Current Bowler */}
      <div className="lg:col-span-3">
        <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
          Bowler
        </p>
        {state.bowler ? (
          <div className="rounded-md bg-surface/40 px-3 py-2 text-sm">
            <p className="truncate font-medium text-foreground">
              {findPlayerName(bowlingTeam, state.bowler)}
            </p>
            <div className="mt-1.5 flex items-center gap-3 font-mono text-xs tabular-nums text-muted-foreground">
              <span>
                O:{" "}
                <strong className="text-foreground">
                  {legalBallsToOvers(bowlerLine?.legalBalls ?? 0)}
                </strong>
              </span>
              <span>
                R:{" "}
                <strong className="text-foreground">
                  {bowlerLine?.runs ?? 0}
                </strong>
              </span>
              <span>
                W:{" "}
                <strong className="text-foreground">
                  {bowlerLine?.wickets ?? 0}
                </strong>
              </span>
              <span>
                Econ:{" "}
                <strong className="text-foreground">
                  {formatEconomy(
                    bowlerLine?.runs ?? 0,
                    bowlerLine?.legalBalls ?? 0,
                  )}
                </strong>
              </span>
            </div>
          </div>
        ) : (
          <div className="rounded-md border border-dashed border-border px-3 py-2.5 text-xs text-muted-foreground">
            Selecting bowler for next over...
          </div>
        )}
      </div>

      {/* Current Over Delivery Pills */}
      <div className="lg:col-span-4">
        <div className="mb-2 flex items-center justify-between text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
          <span>
            {activeOverBalls.length > 0
              ? `Over ${currentOverNumber}`
              : "Recent Deliveries"}
          </span>
          <span className="font-mono tabular-nums">
            {legalBallsToOvers(state.legalBalls)} ov
          </span>
        </div>

        <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto py-0.5">
          {fallbackRecentBalls.length > 0 ? (
            <AnimatePresence initial={false}>
              {fallbackRecentBalls.map((ball) => {
                const { label, tone } = formatBallOutcome(ball);
                return (
                  <motion.span
                    key={ball.seq}
                    title={`Over ${ball.over}.${ball.ball}: ${label}`}
                    initial={{
                      opacity: 0,
                      scale: reduce ? 1 : 0.9,
                      y: reduce ? 0 : 4,
                    }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: reduce ? 1 : 0.9 }}
                    transition={{ duration: DURATION.fast, ease: EASE_OUT }}
                    className={cn(
                      "inline-flex h-8 min-w-[2rem] shrink-0 items-center justify-center rounded-md border px-1.5 font-mono text-xs font-bold tabular-nums",
                      BALL_TONE_CLASSES[tone],
                    )}
                  >
                    {label}
                  </motion.span>
                );
              })}
            </AnimatePresence>
          ) : (
            <span className="text-xs text-muted-foreground">
              Waiting for deliveries...
            </span>
          )}
        </div>
      </div>
    </section>
  );
}
