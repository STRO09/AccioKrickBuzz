"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { CollapsibleSection } from "./CollapsibleSection";
import { DURATION, EASE_OUT } from "./motion";
import {
  formatBallOutcome,
  formatEconomy,
  formatStrikeRate,
  legalBallsToOvers,
} from "@/lib/cricket/formatters";
import { cn } from "@/lib/utils";

export function ScorecardPanel({
  match,
  balls = [],
  collapsible = true,
  defaultCollapsed = false,
}) {
  const [collapsed, setCollapsed] = useState(defaultCollapsed);
  const availableInnings = [match?.firstInnings, match?.state].filter(Boolean);
  const [selectedInnings, setSelectedInnings] = useState(
    () => match?.state?.innings || match?.firstInnings?.innings || 1,
  );

  const activeInnings =
    availableInnings.find((inn) => inn.innings === selectedInnings) ||
    availableInnings[availableInnings.length - 1] ||
    null;

  const teamsMap = {
    [String(match?.teamA?._id)]: match?.teamA,
    [String(match?.teamB?._id)]: match?.teamB,
  };

  const getPlayerName = (team, id) =>
    team?.players?.find((p) => String(p._id) === String(id))?.name || "Player";

  const battingTeam = activeInnings
    ? teamsMap[String(activeInnings.battingTeam)]
    : match?.teamA;
  const bowlingTeam = activeInnings
    ? teamsMap[String(activeInnings.bowlingTeam)]
    : match?.teamB;

  const inningsBalls = [...balls]
    .filter((b) => b.innings === activeInnings?.innings)
    .reverse()
    .slice(0, 12);

  return (
    <section
      aria-label="Detailed match statistics"
      className="flex flex-col rounded-xl border border-border bg-background shadow-sm"
    >
      {/* Panel Header */}
      <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-3">
        <div className="min-w-0">
          <h2 className="text-base font-semibold text-foreground">
            Detailed Scorecard &amp; Stats
          </h2>
          {activeInnings && (
            <p className="text-xs text-muted-foreground">
              {battingTeam?.name} · {activeInnings.runs}/{activeInnings.wickets} (
              {legalBallsToOvers(activeInnings.legalBalls)} ov)
            </p>
          )}
        </div>

        {collapsible && (
          <button
            type="button"
            onClick={() => setCollapsed((v) => !v)}
            aria-expanded={!collapsed}
            aria-label={collapsed ? "Expand scorecard" : "Minimize scorecard"}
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

      <CollapsibleSection open={!collapsed}>
        <div className="space-y-5 p-4">
          {!activeInnings ? (
            <div className="rounded-lg border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
              Detailed batting and bowling scorecards will appear once play starts.
            </div>
          ) : (
            <>
              {/* Innings Switcher */}
              {availableInnings.length > 1 && (
                <div
                  role="tablist"
                  aria-label="Select innings"
                  className="inline-flex rounded-md border border-border bg-surface/40 p-1"
                >
                  {availableInnings.map((inn) => {
                    const team = teamsMap[String(inn.battingTeam)];
                    const active = inn.innings === activeInnings.innings;
                    return (
                      <button
                        key={inn.innings}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setSelectedInnings(inn.innings)}
                        className={cn(
                          "relative rounded-sm px-3 py-1.5 text-xs font-medium transition-colors",
                          active
                            ? "text-foreground"
                            : "text-muted-foreground hover:text-foreground",
                        )}
                      >
                        {active && (
                          <motion.span
                            layoutId="scorecard-innings-tab"
                            className="absolute inset-0 rounded-sm bg-background shadow-sm"
                            transition={{ duration: DURATION.normal, ease: EASE_OUT }}
                            aria-hidden="true"
                          />
                        )}
                        <span className="relative z-10">
                          {team?.shortName || `Inn ${inn.innings}`} ({inn.runs}/{inn.wickets})
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Batting Table */}
              <div>
                <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Batting — {battingTeam?.name}
                </h3>
                <div className="w-full overflow-x-auto rounded-lg border border-border">
                  <table className="w-full min-w-[460px] text-left text-xs sm:text-sm">
                    <thead className="border-b border-border bg-surface/40 text-muted-foreground">
                      <tr>
                        <th className="px-3 py-2 font-medium">Batter</th>
                        <th className="px-2 py-2 text-right font-medium">R</th>
                        <th className="px-2 py-2 text-right font-medium">B</th>
                        <th className="px-2 py-2 text-right font-medium">4s</th>
                        <th className="px-2 py-2 text-right font-medium">6s</th>
                        <th className="px-3 py-2 text-right font-medium">SR</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(activeInnings.batters || []).map((batter) => {
                        const isAtCrease =
                          !batter.out &&
                          (String(batter.id) === String(activeInnings.striker) ||
                            String(batter.id) === String(activeInnings.nonStriker));
                        const isStriker =
                          String(batter.id) === String(activeInnings.striker);

                        return (
                          <tr
                            key={String(batter.id)}
                            className={cn(
                              "border-b border-border/70 last:border-b-0",
                              isAtCrease && "bg-surface/25",
                            )}
                          >
                            <td className="px-3 py-2">
                              <div className="font-medium text-foreground">
                                {getPlayerName(battingTeam, batter.id)}
                                {isStriker && (
                                  <span className="ml-1 text-primary">*</span>
                                )}
                              </div>
                              <div className="text-[11px] text-muted-foreground">
                                {batter.out
                                  ? batter.dismissal || "out"
                                  : isAtCrease
                                    ? "batting"
                                    : "not out"}
                              </div>
                            </td>
                            <td className="px-2 py-2 text-right font-mono font-bold tabular-nums text-foreground">
                              {batter.runs ?? 0}
                            </td>
                            <td className="px-2 py-2 text-right font-mono tabular-nums text-muted-foreground">
                              {batter.balls ?? 0}
                            </td>
                            <td className="px-2 py-2 text-right font-mono tabular-nums text-muted-foreground">
                              {batter.fours ?? 0}
                            </td>
                            <td className="px-2 py-2 text-right font-mono tabular-nums text-muted-foreground">
                              {batter.sixes ?? 0}
                            </td>
                            <td className="px-3 py-2 text-right font-mono tabular-nums text-muted-foreground">
                              {formatStrikeRate(batter.runs, batter.balls)}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Bowling Table */}
              <div>
                <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Bowling — {bowlingTeam?.name}
                </h3>
                <div className="w-full overflow-x-auto rounded-lg border border-border">
                  <table className="w-full min-w-[420px] text-left text-xs sm:text-sm">
                    <thead className="border-b border-border bg-surface/40 text-muted-foreground">
                      <tr>
                        <th className="px-3 py-2 font-medium">Bowler</th>
                        <th className="px-2 py-2 text-right font-medium">O</th>
                        <th className="px-2 py-2 text-right font-medium">M</th>
                        <th className="px-2 py-2 text-right font-medium">R</th>
                        <th className="px-2 py-2 text-right font-medium">W</th>
                        <th className="px-3 py-2 text-right font-medium">Econ</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(activeInnings.bowlers || []).map((bowler) => {
                        const isCurrent =
                          String(bowler.id) === String(activeInnings.bowler);
                        return (
                          <tr
                            key={String(bowler.id)}
                            className={cn(
                              "border-b border-border/70 last:border-b-0",
                              isCurrent && "bg-surface/25",
                            )}
                          >
                            <td className="px-3 py-2 font-medium text-foreground">
                              {getPlayerName(bowlingTeam, bowler.id)}
                              {isCurrent && (
                                <span className="ml-1.5 text-[11px] font-normal text-primary">
                                  (bowling)
                                </span>
                              )}
                            </td>
                            <td className="px-2 py-2 text-right font-mono tabular-nums text-foreground">
                              {legalBallsToOvers(bowler.legalBalls ?? 0)}
                            </td>
                            <td className="px-2 py-2 text-right font-mono tabular-nums text-muted-foreground">
                              {bowler.maidens ?? 0}
                            </td>
                            <td className="px-2 py-2 text-right font-mono tabular-nums text-muted-foreground">
                              {bowler.runs ?? 0}
                            </td>
                            <td className="px-2 py-2 text-right font-mono font-bold tabular-nums text-foreground">
                              {bowler.wickets ?? 0}
                            </td>
                            <td className="px-3 py-2 text-right font-mono tabular-nums text-muted-foreground">
                              {formatEconomy(bowler.runs, bowler.legalBalls)}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Recent Ball-by-Ball Timeline */}
              {inningsBalls.length > 0 && (
                <div>
                  <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Recent Ball-by-Ball Log
                  </h3>
                  <ul className="divide-y divide-border/70 rounded-lg border border-border">
                    {inningsBalls.map((b) => {
                      const { label, tone } = formatBallOutcome(b);
                      return (
                        <li
                          key={b.seq}
                          className="flex items-start gap-3 px-3 py-2 text-xs"
                        >
                          <span className="w-9 shrink-0 pt-0.5 font-mono font-semibold tabular-nums text-muted-foreground">
                            {b.over}.{b.ball}
                          </span>
                          <span
                            className={cn(
                              "inline-flex h-5 min-w-[1.5rem] shrink-0 items-center justify-center rounded-sm px-1 font-mono text-[11px] font-bold",
                              tone === "wicket" && "bg-destructive text-white",
                              tone === "six" && "bg-success text-white",
                              tone === "boundary" && "bg-primary text-white",
                              tone === "extra" && "bg-warning/15 text-warning",
                              (tone === "dot" || tone === "run") &&
                                "bg-surface text-foreground",
                            )}
                          >
                            {label}
                          </span>
                          <span className="min-w-0 flex-1 text-foreground">
                            {b.commentary ||
                              `${b.bowler?.name || "Bowler"} to ${b.striker?.name || "Batter"}`}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}
            </>
          )}
        </div>
      </CollapsibleSection>
    </section>
  );
}
