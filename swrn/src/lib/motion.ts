/**
 * SWRN motion system (guidelines p.16).
 * Arch reveal: 600–900ms. Champagne line trace: 700–1100ms. Button feedback: 150–250ms.
 * One easing family, no springs or bounce. Reduced motion is handled by <MotionConfig reducedMotion="user">
 * and the CSS override in globals.css.
 */
export const ease = [0.22, 1, 0.36, 1] as const;
export const easeInOut = [0.65, 0, 0.35, 1] as const;

export const duration = {
  feedback: 0.2,
  ui: 0.45,
  reveal: 0.8,
  arch: 0.9,
  line: 1.1,
} as const;

export const stagger = 0.08;

export const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  show: { opacity: 1, y: 0, transition: { duration: duration.reveal, ease } },
};
