interface StatCardProps {
  label: string;
  value: string;
  hint?: string;
  accent?: boolean;
}

export function StatCard({ label, value, hint, accent }: StatCardProps) {
  return (
    <div
      className={`rounded-[var(--radius)] border border-border bg-bg-elevated p-4 shadow-[var(--shadow)] ${
        accent ? "ring-1 ring-accent/20" : ""
      }`}
    >
      <p className="text-[0.6875rem] font-medium tracking-[0.06em] text-text-muted uppercase">
        {label}
      </p>
      <p
        className={`mt-2 font-mono text-[1.375rem] leading-none tracking-tight tabular ${
          accent ? "text-accent" : "text-text"
        }`}
      >
        {value}
      </p>
      {hint ? (
        <p className="mt-2 text-xs leading-snug text-text-muted">{hint}</p>
      ) : null}
    </div>
  );
}
