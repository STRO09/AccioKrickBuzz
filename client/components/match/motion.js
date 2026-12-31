/* Shared Motion tokens, derived from the design system's CSS custom properties
   in app/globals.css (MOTION) so JS and CSS animations stay in lockstep. */

export const EASE_OUT = [0.23, 1, 0.32, 1];
export const EASE_IN_OUT = [0.77, 0, 0.175, 1];

export const DURATION = {
  fast: 0.15,
  normal: 0.25,
  slow: 0.4,
};

/* Interruptible physical motion (drawer, celebratory lift). */
export const SPRING = { type: "spring", duration: 0.5, bounce: 0.2 };
