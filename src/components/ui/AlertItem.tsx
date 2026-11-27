"use client";

import type { Alert } from "@/types";
import { alertTypeLabel, formatTime } from "@/lib/format";

interface AlertItemProps {
  alert: Alert;
  onMarkRead?: (id: string) => void;
}

export function AlertItem({ alert, onMarkRead }: AlertItemProps) {
  return (
    <article
      className={`flex gap-3 rounded-[var(--radius)] border border-border bg-bg-elevated p-3.5 shadow-[var(--shadow)] ${
        alert.read ? "opacity-60" : ""
      }`}
    >
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[0.6875rem] font-medium tracking-[0.04em] text-text-muted uppercase">
            {alertTypeLabel(alert.type)}
          </span>
          {!alert.read ? (
            <span className="size-1.5 rounded-full bg-warning" aria-label="Unread" />
          ) : null}
        </div>
        <p className="mt-1 text-sm leading-snug text-pretty text-text">
          {alert.message}
        </p>
        <p className="mt-1.5 font-mono text-[0.6875rem] tabular text-text-muted">
          {formatTime(alert.timestamp)}
        </p>
      </div>
      {!alert.read && onMarkRead ? (
        <button
          type="button"
          onClick={() => onMarkRead(alert.id)}
          className="shrink-0 self-start rounded-[var(--radius-sm)] border border-border px-2 py-1 text-xs font-medium text-text-secondary transition-colors duration-150 hover:bg-bg-hover active:scale-[0.96]"
        >
          Mark read
        </button>
      ) : null}
    </article>
  );
}
