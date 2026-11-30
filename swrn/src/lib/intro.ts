/** Seconds to hold hero animations while the brand reveal is on screen (first visit per session). */
export function introDelay() {
  if (typeof document === "undefined") return 0;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return 0;
  return document.documentElement.classList.contains("intro-seen") ? 0 : 1.45;
}
