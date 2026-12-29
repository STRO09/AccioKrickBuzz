import Link from "next/link";
import { ArrowUpRight, MapPin } from "lucide-react";
import { TeamCrest } from "@/components/cricket/TeamCrest";
import {
  formatMatchTime,
  legalBallsToOvers,
} from "@/lib/cricket/formatters";
import { cn } from "@/lib/utils";

function getTeamInningsScore(match, teamId) {
  const { firstInnings, state } = match;
  if (state && String(state.battingTeam) === String(teamId)) {
    return state;
  }
  if (firstInnings && String(firstInnings.battingTeam) === String(teamId)) {
    return firstInnings;
  }
  return null;
}

export function MatchCard({ match }) {
  const { _id, teamA, teamB, status, series, matchNumber, venue, result, scheduledAt, state } =
    match;
  const isLive = status === "live";
  const isCompleted = status === "completed";
  const isDemo = _id === "demo";

  const scoreA = getTeamInningsScore(match, teamA?._id);
  const scoreB = getTeamInningsScore(match, teamB?._id);

  const chaseNeed =
    isLive && state?.target != null
      ? Math.max(0, state.target - state.runs)
      : null;
  const ballsLeft =
    isLive && state?.target != null
      ? Math.max(0, 120 - (state.legalBalls || 0))
      : null;

  return (
    <Link
      href={`/matches/${_id}`}
      className={cn(
        "group block min-w-0 overflow-hidden rounded-xl border bg-background p-4 shadow-sm transition-colors hover:border-primary/60 hover:bg-surface/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
        isLive ? "border-primary/40" : "border-border",
      )}
    >
      {/* Top meta row: series + status badge */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-xs font-medium text-muted-foreground">
            {series || "International T20"}
            {matchNumber ? ` · ${matchNumber}` : ""}
          </p>
        </div>

        <span
          className={cn(
            "inline-flex shrink-0 items-center gap-1.5 rounded-md px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide",
            isLive && "bg-destructive/15 text-destructive",
            status === "upcoming" && "bg-surface text-foreground",
            isCompleted && "bg-success/15 text-success",
          )}
        >
          {isLive && (
            <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-destructive opacity-75" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-destructive" />
            </span>
          )}
          {isDemo ? "LIVE DEMO" : status.toUpperCase()}
        </span>
      </div>

      {/* Teams & Scores */}
      <div className="mt-3 space-y-2.5">
        {[
          { team: teamA, innings: scoreA },
          { team: teamB, innings: scoreB },
        ].map(({ team, innings }) => {
          const isBattingNow =
            isLive && state && String(state.battingTeam) === String(team?._id);

          return (
            <div
              key={team?._id || team?.shortName}
              className="flex items-center justify-between gap-3"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <TeamCrest shortName={team?.shortName} size="sm" />
                <span
                  className={cn(
                    "truncate text-sm sm:text-base",
                    isBattingNow
                      ? "font-semibold text-foreground"
                      : "font-medium text-foreground/90",
                  )}
                >
                  {team?.name || "TBD"}
                </span>
                {isBattingNow && (
                  <span
                    className="h-1.5 w-1.5 shrink-0 rounded-full bg-primary"
                    title="Currently batting"
                  />
                )}
              </div>

              <div className="shrink-0 text-right font-mono tabular-nums">
                {innings ? (
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-base font-bold text-foreground">
                      {innings.runs}/{innings.wickets}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      ({legalBallsToOvers(innings.legalBalls)})
                    </span>
                  </div>
                ) : (
                  <span className="text-xs text-muted-foreground">
                    {status === "upcoming" ? "Yet to bat" : "—"}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom situation / venue / action */}
      <div className="mt-3.5 flex items-center justify-between gap-2 border-t border-border/80 pt-2.5 text-xs">
        <div className="min-w-0 flex-1">
          {isLive && chaseNeed !== null ? (
            <p className="truncate font-medium text-primary">
              {teamB?.shortName} need {chaseNeed} runs from {ballsLeft} balls
            </p>
          ) : isLive && state ? (
            <p className="truncate font-medium text-primary">
              {teamA?.shortName} opted to bat · Innings {state.innings} in progress
            </p>
          ) : isCompleted && result ? (
            <p className="truncate font-medium text-success">{result}</p>
          ) : (
            <p className="truncate text-muted-foreground" suppressHydrationWarning>
              Starts at {formatMatchTime(scheduledAt)}
            </p>
          )}

          {venue && (
            <p className="mt-0.5 flex items-center gap-1 truncate text-[11px] text-muted-foreground">
              <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
              <span className="truncate">{venue}</span>
            </p>
          )}
        </div>

        <span className="inline-flex shrink-0 items-center gap-1 font-medium text-primary group-hover:underline">
          <span>Match Centre</span>
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </span>
      </div>
    </Link>
  );
}
