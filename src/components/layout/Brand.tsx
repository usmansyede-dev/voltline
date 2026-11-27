/** Wordmark only — no letter-in-a-box badge. */
export function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <div className={`flex min-w-0 items-center ${compact ? "gap-2" : "gap-2.5"}`}>
      <SignalMark className="shrink-0 text-accent" />
      <div className="min-w-0 leading-none">
        <p
          className={`font-semibold tracking-[-0.03em] text-text ${
            compact ? "text-sm" : "text-[0.9375rem]"
          }`}
        >
          Voltline
        </p>
        {!compact ? (
          <p className="mt-1 text-[0.625rem] tracking-[0.12em] text-text-muted uppercase">
            Home energy
          </p>
        ) : null}
      </div>
    </div>
  );
}

/** Custom signal mark — not a Lucide icon, not a letter tile. */
function SignalMark({ className = "" }: { className?: string }) {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 22 22"
      fill="none"
      aria-hidden
      className={className}
    >
      <path
        d="M2 11h4.5L9 5.5 12.5 16.5 15 11h5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
    </svg>
  );
}
