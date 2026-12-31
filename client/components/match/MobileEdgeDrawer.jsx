"use client";

import { useEffect, useRef } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { X } from "lucide-react";
import { DURATION, EASE_OUT, SPRING } from "./motion";
import { cn } from "@/lib/utils";

/**
 * Accessible mobile slide-over drawer supporting left/right placement,
 * Escape key dismissal, backdrop tap, and horizontal swipe-to-dismiss.
 */
export function MobileEdgeDrawer({
  open,
  side = "left",
  title,
  onClose,
  children,
}) {
  const reduce = useReducedMotion();
  const touchStartX = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches?.[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e) => {
    if (touchStartX.current == null) return;
    const endX = e.changedTouches?.[0]?.clientX ?? touchStartX.current;
    const deltaX = endX - touchStartX.current;
    touchStartX.current = null;

    if (side === "left" && deltaX < -55) onClose?.();
    if (side === "right" && deltaX > 55) onClose?.();
  };

  const offscreen = side === "left" ? "-100%" : "100%";

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="drawer"
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label={title}
        >
          {/* Backdrop */}
          <motion.div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: DURATION.normal, ease: EASE_OUT }}
            onClick={onClose}
            aria-hidden="true"
          />

          {/* Drawer panel */}
          <motion.div
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            initial={{ x: reduce ? 0 : offscreen, opacity: reduce ? 0 : 1 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: reduce ? 0 : offscreen, opacity: reduce ? 0 : 1 }}
            transition={
              reduce ? { duration: DURATION.fast } : SPRING
            }
            className={cn(
              "relative z-10 flex h-full w-[88vw] max-w-sm flex-col border-border bg-background shadow-xl",
              "pb-[env(safe-area-inset-bottom)] pt-[env(safe-area-inset-top)]",
              side === "left" ? "mr-auto border-r" : "ml-auto border-l",
            )}
          >
            <div className="flex items-center justify-between border-b border-border px-4 py-3">
              <div>
                <h2 className="text-base font-semibold text-foreground">{title}</h2>
                <p className="text-[11px] text-muted-foreground">
                  Swipe {side === "left" ? "left" : "right"} or tap close to dismiss
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label={`Close ${title}`}
                className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-border bg-background text-foreground hover:bg-surface"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-3">{children}</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
