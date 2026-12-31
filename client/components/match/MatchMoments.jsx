"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { DURATION, EASE_OUT } from "./motion";
import styles from "./MatchMoments.module.css";

function ballMoment(ball) {
  if (!ball) return null;
  if (ball.wicket?.type === "bowled") return { type: "bowled" };
  if (ball.wicket) return { type: "out", dismissal: ball.wicket.type };
  if (ball.runsBat === 4 || ball.runsBat === 6) {
    return { type: "bat", outcome: ball.runsBat === 6 ? "six" : "four" };
  }
  return null;
}

/**
 * Derives the current live cue from new deliveries. Initial hydration,
 * reconnect catch-up replays, and out-of-order/replayed seqs never fire a cue.
 */
export function useMatchMoment(match, latestBall, isReplaying = false) {
  const [seenSeq, setSeenSeq] = useState(latestBall?.seq ?? 0);
  const [moment, setMoment] = useState(null);

  if (latestBall && latestBall.seq > seenSeq) {
    setSeenSeq(latestBall.seq);
    const cue =
      !isReplaying && match?.status === "live" ? ballMoment(latestBall) : null;
    setMoment(cue ? { ...cue, seq: latestBall.seq } : null);
  }

  useEffect(() => {
    if (!moment) return;
    const hold = moment.type === "out" ? 420 : 620;
    const timer = setTimeout(() => setMoment(null), hold);
    return () => clearTimeout(timer);
  }, [moment]);

  return moment;
}

function momentTone(moment) {
  if (moment?.type !== "bat") return styles.wicketTone;
  return moment.outcome === "six" ? styles.six : styles.four;
}

/** Number-level visual consequences: boundary sweep, six ring, wicket fracture. */
export function MomentAccent({ moment }) {
  return (
    <AnimatePresence initial={false}>
      {moment && <MomentAccentItem key={moment.seq} moment={moment} />}
    </AnimatePresence>
  );
}

function MomentAccentItem({ moment }) {
  const reduce = useReducedMotion();
  const isSix = moment.type === "bat" && moment.outcome === "six";
  const isFour = moment.type === "bat" && moment.outcome === "four";
  const isWicket = moment.type === "bowled" || moment.type === "out";
  const duration = isSix ? 0.55 : isWicket ? DURATION.slow : 0.35;

  return (
    <>
      {moment.type === "bat" && (
        <>
          <motion.span
            aria-hidden="true"
            className={`${styles.sweep} ${momentTone(moment)}`}
            initial={{ scaleX: 0, opacity: 0 }}
            animate={{
              scaleX: reduce ? 1 : [0, 1, 1],
              opacity: [0, 1, 1, 0],
            }}
            transition={{
              scaleX: {
                duration,
                ease: EASE_OUT,
                times: [0, isSix ? 0.45 : 0.4, 1],
              },
              opacity: {
                duration,
                ease: EASE_OUT,
                times: [0, 0.18, 0.65, 1],
              },
            }}
          />
          {isSix && (
            <motion.span
              aria-hidden="true"
              className={`${styles.ring} ${styles.six}`}
              initial={{ scale: 0.85, opacity: 0.45 }}
              animate={{ scale: reduce ? 1 : 1.45, opacity: 0 }}
              transition={{ duration, ease: EASE_OUT }}
            />
          )}
        </>
      )}

      {isWicket && (
        <motion.span
          aria-hidden="true"
          className={`${styles.fracture} ${styles.wicketTone}`}
          initial={{ scaleY: 0, opacity: 0.9 }}
          animate={{ scaleY: reduce ? 1 : [0, 1, 1], opacity: [0.9, 0.9, 0] }}
          transition={{
            scaleY: { duration, ease: EASE_OUT, times: [0, 0.35, 1] },
            opacity: { duration, ease: EASE_OUT, times: [0, 0.45, 1] },
          }}
        />
      )}
    </>
  );
}

function MomentIcon({ moment }) {
  const reduce = useReducedMotion();
  const tone = momentTone(moment);

  if (moment.type === "bat") {
    const isSix = moment.outcome === "six";
    return (
      <svg
        className={`${styles.icon} ${tone}`}
        width={isSix ? 30 : 26}
        height="22"
        viewBox="0 0 30 22"
        fill="none"
        aria-hidden="true"
      >
        <motion.path
          d={isSix ? "M2 20 Q 14 -2 28 10" : "M2 18 Q 12 3 24 13"}
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          initial={{ pathLength: 0, opacity: 0.5 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: isSix ? 0.4 : DURATION.normal, ease: EASE_OUT }}
        />
        {isSix && (
          <motion.circle
            cx="28"
            cy="10"
            r="2.5"
            fill="currentColor"
            initial={{ y: reduce ? 0 : 8, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: DURATION.normal, ease: EASE_OUT, delay: 0.08 }}
          />
        )}
      </svg>
    );
  }

  if (moment.type === "bowled") {
    return (
      <svg
        className={`${styles.icon} ${styles.wicketTone}`}
        width="22"
        height="22"
        viewBox="0 0 22 22"
        fill="none"
        aria-hidden="true"
      >
        {[4, 10, 16].map((x, i) => (
          <motion.rect
            key={x}
            x={x}
            y="6"
            width="2"
            height="14"
            rx="0.5"
            fill="currentColor"
            style={{ transformOrigin: `${x + 1}px 20px` }}
            initial={{ rotate: 0 }}
            animate={{ rotate: reduce ? 0 : i === 0 ? -28 : i === 2 ? 28 : 0 }}
            transition={{
              duration: DURATION.normal,
              ease: EASE_OUT,
              delay: reduce ? 0 : i * 0.04,
            }}
          />
        ))}
        {[3, 15].map((x, i) => (
          <motion.rect
            key={x}
            x={x}
            y="4.5"
            width="6"
            height="1.5"
            rx="0.5"
            fill="currentColor"
            initial={{ opacity: 1, y: 0, rotate: 0 }}
            animate={{
              opacity: 0,
              y: reduce ? 0 : -5,
              rotate: reduce ? 0 : i === 0 ? -35 : 35,
            }}
            transition={{ duration: DURATION.slow, ease: EASE_OUT, delay: 0.04 }}
          />
        ))}
      </svg>
    );
  }

  return (
    <motion.span
      aria-hidden="true"
      className={`${styles.outMark} ${styles.wicketTone}`}
      initial={{ scale: 0.6, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: DURATION.fast, ease: EASE_OUT }}
    />
  );
}

/** Editorial moment label in the dedicated lane beneath the score numbers. */
export function MatchMoments({ moment }) {
  const reduce = useReducedMotion();

  return (
    <div className={styles.lane} aria-live="polite">
      <AnimatePresence initial={false}>
        {moment && (
          <motion.div
            key={moment.seq}
            data-moment-cue={moment.type}
            className={`${styles.laneItem} ${momentTone(moment)} ${
              moment.type === "bat" && moment.outcome === "six" ? styles.sixItem : ""
            }`}
            initial={{ opacity: 0, x: reduce ? 0 : -12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{
              opacity: 0,
              y: reduce ? 0 : -4,
              transition: { duration: DURATION.fast, ease: EASE_OUT },
            }}
            transition={{
              duration: moment.type === "out" ? DURATION.fast : DURATION.normal,
              ease: EASE_OUT,
            }}
          >
            <MomentIcon moment={moment} />
            <span className={styles.word}>
              {moment.type === "bat"
                ? moment.outcome === "six"
                  ? "SIX"
                  : "FOUR"
                : moment.type === "bowled"
                  ? "BOWLED"
                  : "OUT"}
            </span>
            {moment.type === "out" && (
              <span className={styles.dismissal}>
                {moment.dismissal.replaceAll("_", " ")}
              </span>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
