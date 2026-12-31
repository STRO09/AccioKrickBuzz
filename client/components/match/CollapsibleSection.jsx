"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { DURATION, EASE_OUT } from "./motion";

/** Measured height accordion with reduced-motion opacity fallback. */
export function CollapsibleSection({ open, children, className }) {
  const reduce = useReducedMotion();

  return (
    <AnimatePresence initial={false}>
      {open && (
        <motion.div
          key="content"
          className={className}
          style={{ overflow: "hidden" }}
          initial={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
          animate={reduce ? { opacity: 1 } : { height: "auto", opacity: 1 }}
          exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
          transition={{
            duration: reduce ? 0.01 : DURATION.normal,
            ease: EASE_OUT,
          }}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
