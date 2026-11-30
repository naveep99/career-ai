/**
 * Brand reveal on first visit per session. Pure CSS so it can never block the page:
 * the wordmark is unveiled left-to-right, the sparkle lands, and the panel lifts away by ~2.2s.
 * Skipped via `html.intro-seen` (set by the inline script in the root layout) and for reduced motion.
 */
export function IntroReveal() {
  return (
    <div aria-hidden className="intro-overlay pointer-events-none fixed inset-0 z-[100] flex items-center justify-center bg-slate">
      <div className="intro-mark relative w-[min(56vw,300px)]">
        <span
          className="block aspect-[855/206] bg-champagne"
          style={{
            WebkitMask: "url(/brand/swrn-wordmark.svg) center / contain no-repeat",
            mask: "url(/brand/swrn-wordmark.svg) center / contain no-repeat",
          }}
        />
      </div>
      <span className="intro-line absolute bottom-[calc(50%-4.5rem)] left-1/2 h-px w-24 bg-champagne/60" />
    </div>
  );
}
