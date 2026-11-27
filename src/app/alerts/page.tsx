"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { AlertItem } from "@/components/ui/AlertItem";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageHeader } from "@/components/ui/PageHeader";
import { PageSkeleton } from "@/components/ui/Skeleton";
import { useHome } from "@/context/HomeContext";
import { alertTypeLabel } from "@/lib/format";
import type { AlertType } from "@/types";

const FILTERS: Array<"all" | AlertType> = [
  "all",
  "high_temperature",
  "geyser_long_on",
  "door_open_night",
  "high_power",
];

export default function AlertsPage() {
  const {
    hydrated,
    alerts,
    unreadAlerts,
    markAlertRead,
    markAllAlertsRead,
  } = useHome();
  const [filter, setFilter] = useState<"all" | AlertType>("all");

  const filtered = useMemo(() => {
    if (filter === "all") return alerts;
    return alerts.filter((a) => a.type === filter);
  }, [alerts, filter]);

  if (!hydrated) return <PageSkeleton />;

  return (
    <div className="animate-fade-up space-y-6">
      <PageHeader
        title="Alerts"
        description="Rules watch temperature, geyser runtime, night doors, and whole-home power."
        action={
          unreadAlerts > 0 ? (
            <button
              type="button"
              onClick={markAllAlertsRead}
              className="rounded-[var(--radius-sm)] border border-border bg-bg-elevated px-3 py-1.5 text-xs font-medium text-text-secondary transition-colors duration-150 hover:bg-bg-hover active:scale-[0.96]"
            >
              Mark all read
            </button>
          ) : null
        }
      />

      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {FILTERS.map((f) => {
          const active = filter === f;
          const label = f === "all" ? "All" : alertTypeLabel(f);
          return (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={`shrink-0 rounded-[var(--radius-sm)] border px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors duration-150 active:scale-[0.96] ${
                active
                  ? "border-accent/30 bg-accent-muted text-accent"
                  : "border-border bg-bg-elevated text-text-secondary hover:bg-bg-hover"
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-[var(--radius)] border border-border bg-bg-elevated">
          <EmptyState
            title="No alerts"
            description={
              filter === "all"
                ? "Nothing has tripped yet. Turn on a geyser or push power high to see rules fire."
                : "No alerts of this type yet."
            }
          />
        </div>
      ) : (
        <ul className="space-y-2">
          {filtered.map((alert) => (
            <li key={alert.id}>
              <AlertItem alert={alert} onMarkRead={markAlertRead} />
            </li>
          ))}
        </ul>
      )}

      <p className="text-center text-xs text-text-muted md:hidden">
        Prefer MQTT-style traffic?{" "}
        <Link href="/logs" className="font-medium text-accent underline-offset-2 hover:underline">
          Open logs
        </Link>
      </p>
    </div>
  );
}
