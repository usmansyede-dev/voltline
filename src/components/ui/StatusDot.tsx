interface StatusDotProps {
  on: boolean;
  label?: string;
}

export function StatusDot({ on, label }: StatusDotProps) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span
        className={`inline-block size-1.5 rounded-full ${
          on ? "bg-on" : "bg-off"
        }`}
        aria-hidden
      />
      {label ? (
        <span className="text-xs text-text-secondary">{label}</span>
      ) : (
        <span className="sr-only">{on ? "On" : "Off"}</span>
      )}
    </span>
  );
}
