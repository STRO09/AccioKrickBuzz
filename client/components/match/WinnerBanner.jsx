"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Trophy } from "lucide-react";
import { TeamCrest } from "@/components/cricket/TeamCrest";
import { DURATION, EASE_OUT } from "./motion";
import styles from "./WinnerBanner.module.css";

/** Static, persistent result section for completed matches. */
export function WinnerBanner({ match }) {
  const reduce = useReducedMotion();
  const status = match?.status;
  const [previousStatus, setPreviousStatus] = useState(status);
  const [celebrating, setCelebrating] = useState(false);

  // Only animate for viewers who were watching while the match was live.
  if (status !== previousStatus) {
    setPreviousStatus(status);
    setCelebrating(previousStatus === "live" && status === "completed");
  }

  if (status !== "completed" || !match?.result) return null;

  const { result, teamA, teamB } = match;
  const winner = [teamA, teamB].find(
    (team) => team?.name && result.startsWith(team.name),
  );

  const enter = (delay = 0) =>
    celebrating
      ? {
          initial: { opacity: 0, y: reduce ? 0 : 10, scale: reduce ? 1 : 0.96 },
          animate: { opacity: 1, y: 0, scale: 1 },
          transition: { duration: DURATION.slow, ease: EASE_OUT, delay },
        }
      : {};

  return (
    <motion.section
      aria-label="Match result"
      className={`relative flex flex-wrap items-center gap-3 overflow-hidden rounded-xl border border-success/35 bg-success/10 px-4 py-3.5 text-success ${styles.banner}`}
      {...enter(0)}
    >
      {celebrating && (
        <motion.span
          aria-hidden="true"
          className={styles.accentRule}
          initial={{ scaleX: 0, opacity: 0.8 }}
          animate={{ scaleX: 1, opacity: 0.35 }}
          transition={{ duration: DURATION.slow, ease: EASE_OUT }}
        />
      )}

      <motion.div className={styles.trophy} {...enter(0.04)}>
        <Trophy className="h-5 w-5 text-warning" aria-hidden="true" />
      </motion.div>

      {winner && (
        <motion.div className={styles.crest} {...enter(0.08)}>
          <TeamCrest shortName={winner.shortName} size="md" />
        </motion.div>
      )}

      <div className={styles.copy}>
        <motion.p
          className="text-[11px] font-semibold uppercase tracking-[0.14em] opacity-80"
          {...enter(0.1)}
        >
          Match Result
        </motion.p>
        <motion.p
          className="text-base font-bold leading-snug sm:text-lg"
          {...enter(0.14)}
        >
          {result}
        </motion.p>
      </div>
    </motion.section>
  );
}
