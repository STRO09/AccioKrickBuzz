"use client";

import { motion, useReducedMotion } from "motion/react";
import { Sparkles } from "lucide-react";
import { DURATION, EASE_OUT } from "./motion";
import { formatBallOutcome } from "@/lib/cricket/formatters";
import { cn } from "@/lib/utils";

export function AiCommentaryBanner({ latestBall, isLive }) {
  const reduce = useReducedMotion();
  const outcome = latestBall ? formatBallOutcome(latestBall) : null;

  return (
    <section
      aria-label="AI ball commentary"
      className="flex items-start gap-3 rounded-xl border border-primary/25 bg-surface/40 px-4 py-3"
    >
      <span className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-primary/15 text-primary">
        <Sparkles className="h-4 w-4" aria-hidden="true" />
      </span>

      <motion.div
        key={latestBall?.seq ?? "empty"}
        initial={{ opacity: 0.55, y: reduce ? 0 : 4 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: DURATION.fast, ease: EASE_OUT }}
        className="min-w-0 flex-1"
      >
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wide text-primary">
            AI Ball Commentary
          </span>
          {latestBall && (
            <span className="font-mono text-xs text-muted-foreground tabular-nums">
              Over {latestBall.over}.{latestBall.ball}
              {latestBall.bowler?.name && latestBall.striker?.name
                ? ` · ${latestBall.bowler.name} to ${latestBall.striker.name}`
                : ""}
            </span>
          )}
          {outcome && (
            <span
              className={cn(
                "rounded-sm px-1.5 py-0.5 font-mono text-[11px] font-semibold",
                outcome.tone === "wicket" && "bg-destructive/15 text-destructive",
                outcome.tone === "six" && "bg-success/15 text-success",
                outcome.tone === "boundary" && "bg-primary/15 text-primary",
                outcome.tone !== "wicket" &&
                  outcome.tone !== "six" &&
                  outcome.tone !== "boundary" &&
                  "bg-background text-foreground",
              )}
            >
              {outcome.label}
            </span>
          )}
        </div>

        {latestBall?.commentary ? (
          <p className="mt-1 text-sm leading-relaxed text-foreground">
            {latestBall.commentary}
          </p>
        ) : latestBall ? (
          <p className="mt-1 text-sm text-muted-foreground">
            {isLive
              ? "Awaiting AI commentary for this delivery..."
              : "Commentary unavailable for this delivery."}
          </p>
        ) : (
          <p className="mt-1 text-sm text-muted-foreground">
            Ball-by-ball AI commentary will appear here once deliveries begin.
          </p>
        )}
      </motion.div>
    </section>
  );
}
