"use client";

import { useMemo, useState } from "react";
import { Pause, Play, Trash2 } from "lucide-react";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageHeader } from "@/components/ui/PageHeader";
import { PageSkeleton } from "@/components/ui/Skeleton";
import { useHome } from "@/context/HomeContext";
import { formatTime } from "@/lib/format";

export default function LogsPage() {
  const {
    hydrated,
    rooms,
    logs,
    logsPaused,
    setLogsPaused,
    clearLogs,
  } = useHome();
  const [roomFilter, setRoomFilter] = useState<string>("all");

  const filtered = useMemo(() => {
    if (roomFilter === "all") return logs;
    if (roomFilter === "home") return logs.filter((l) => l.roomId === "home");
    return logs.filter((l) => l.roomId === roomFilter);
  }, [logs, roomFilter]);

  if (!hydrated) return <PageSkeleton />;

  return (
    <div className="animate-fade-up space-y-6">
      <PageHeader
        title="Logs"
        description="Live device messages in MQTT topic style — what an ESP32 would publish."
        action={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setLogsPaused(!logsPaused)}
              className="inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border border-border bg-bg-elevated px-3 py-1.5 text-xs font-medium text-text-secondary transition-colors duration-150 hover:bg-bg-hover active:scale-[0.96]"
            >
              {logsPaused ? (
                <>
                  <Play size={13} strokeWidth={2} aria-hidden />
                  Resume
                </>
              ) : (
                <>
                  <Pause size={13} strokeWidth={2} aria-hidden />
                  Pause
                </>
              )}
            </button>
            <button
              type="button"
              onClick={clearLogs}
              className="inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border border-border bg-bg-elevated px-3 py-1.5 text-xs font-medium text-text-secondary transition-colors duration-150 hover:bg-bg-hover active:scale-[0.96]"
              aria-label="Clear logs"
            >
              <Trash2 size={13} strokeWidth={2} aria-hidden />
              Clear
            </button>
          </div>
        }
      />

      <div className="flex flex-wrap items-center gap-2">
        <span
          className={`inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border px-2.5 py-1 text-[0.6875rem] font-medium ${
            logsPaused
              ? "border-warning/30 bg-warning-muted text-warning"
              : "border-success/30 bg-success-muted text-success"
          }`}
        >
          <span
            className={`size-1.5 rounded-full ${
              logsPaused ? "bg-warning" : "bg-success"
            }`}
          />
          {logsPaused ? "Paused" : "Live"}
        </span>
        <div className="flex gap-1.5 overflow-x-auto">
          <FilterChip
            active={roomFilter === "all"}
            onClick={() => setRoomFilter("all")}
            label="All"
          />
          <FilterChip
            active={roomFilter === "home"}
            onClick={() => setRoomFilter("home")}
            label="Home"
          />
          {rooms.map((room) => (
            <FilterChip
              key={room.id}
              active={roomFilter === room.id}
              onClick={() => setRoomFilter(room.id)}
              label={room.name}
            />
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-[var(--radius)] border border-border bg-bg-elevated">
          <EmptyState
            title="No messages yet"
            description="Wait a few seconds for the simulator to publish, or clear the room filter."
          />
        </div>
      ) : (
        <div className="overflow-hidden rounded-[var(--radius)] border border-border bg-[#0f1110] shadow-[var(--shadow)] dark:bg-[#080808]">
          <div className="flex items-center justify-between border-b border-white/10 px-3 py-2">
            <p className="font-mono text-[0.625rem] tracking-[0.08em] text-white/40 uppercase">
              broker · local sim
            </p>
            <p className="font-mono text-[0.625rem] tabular text-white/40">
              {filtered.length} msgs
            </p>
          </div>
          <ul className="max-h-[min(70vh,640px)] overflow-y-auto font-mono text-[0.75rem] leading-relaxed">
            {filtered.map((log) => (
              <li
                key={log.id}
                className="border-b border-white/[0.06] px-3 py-2.5 last:border-0"
              >
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
                  <span className="tabular text-teal-400/80">
                    {formatTime(log.timestamp)}
                  </span>
                  <span className="text-amber-200/90">{log.topic}</span>
                </div>
                <pre className="mt-1 overflow-x-auto text-white/70 whitespace-pre-wrap">
                  {JSON.stringify(log.payload)}
                </pre>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function FilterChip({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`shrink-0 rounded-[var(--radius-sm)] border px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-colors duration-150 active:scale-[0.96] ${
        active
          ? "border-accent/30 bg-accent-muted text-accent"
          : "border-border bg-bg-elevated text-text-secondary hover:bg-bg-hover"
      }`}
    >
      {label}
    </button>
  );
}
