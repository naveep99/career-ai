/** Blank canvas shown while a dynamic route resolves its params (only for ids not prebuilt). */
export function ScreenFallback() {
  return <div className="h-full min-h-dvh bg-canvas" aria-busy="true" aria-label="Loading" />;
}
