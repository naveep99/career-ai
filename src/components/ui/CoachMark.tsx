/** The CareerAI coach mark: navy circle, clay "head", shoulder arc. */
export function CoachMark({
  size = 28,
  inverse = false,
  className,
}: {
  size?: number;
  /** Light circle on dark surfaces (prototype snapshot insight card). */
  inverse?: boolean;
  className?: string;
}) {
  const circle = inverse ? "#F7F5F0" : "#263C50";
  const arc = inverse ? "#263C50" : "#F7F5F0";
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" aria-hidden="true" focusable="false" className={className ?? "flex-none"}>
      <circle cx="14" cy="14" r="14" fill={circle} />
      <path d="M7.5 18.5c2.6-3.6 10.4-3.6 13 0" stroke={arc} strokeWidth="1.8" fill="none" strokeLinecap="round" />
      <circle cx="14" cy="11.5" r="3" fill="#D97757" />
    </svg>
  );
}

export function Wordmark({ size = 17 }: { size?: number }) {
  return (
    <span className="font-display font-extrabold tracking-[-0.02em] text-navy" style={{ fontSize: size }}>
      CareerAI
    </span>
  );
}
