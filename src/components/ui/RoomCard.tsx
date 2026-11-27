"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { Room } from "@/types";
import { formatTemp } from "@/lib/format";
import { roomPowerWatts } from "@/lib/power";
import { StatusDot } from "./StatusDot";

interface RoomCardProps {
  room: Room;
  temperatureUnit: "C" | "F";
  compact?: boolean;
  onQuickToggle?: (deviceId: string) => void;
}

export function RoomCard({
  room,
  temperatureUnit,
  compact,
  onQuickToggle,
}: RoomCardProps) {
  const onCount = room.devices.filter((d) => d.isOn).length;
  const watts = Math.round(roomPowerWatts(room));
  const primary = room.devices.filter((d) =>
    ["light", "ac", "fan"].includes(d.type)
  ).slice(0, 3);

  return (
    <article className="flex flex-col rounded-[var(--radius)] border border-border bg-bg-elevated shadow-[var(--shadow)] transition-colors duration-150 hover:border-border-strong">
      <Link
        href={`/rooms/${room.id}`}
        className="flex items-start justify-between gap-3 p-4 active:scale-[0.99]"
      >
        <div className="min-w-0">
          <h3 className="text-[0.9375rem] font-semibold tracking-tight text-text">
            {room.name}
          </h3>
          <p className="mt-1.5 font-mono text-sm tabular text-text-secondary">
            {formatTemp(room.sensors.temperature, temperatureUnit)}
            <span className="mx-1.5 text-border-strong">·</span>
            {room.sensors.humidity.toFixed(0)}% RH
          </p>
          <div className="mt-2 flex items-center gap-3">
            <StatusDot
              on={onCount > 0}
              label={`${onCount} of ${room.devices.length} on`}
            />
            <span className="font-mono text-[0.6875rem] tabular text-text-muted">
              {watts} W
            </span>
          </div>
        </div>
        <ChevronRight
          size={18}
          strokeWidth={1.75}
          className="mt-0.5 shrink-0 text-text-muted"
          aria-hidden
        />
      </Link>

      {!compact && onQuickToggle && primary.length > 0 ? (
        <div className="flex flex-wrap gap-1.5 border-t border-border px-4 py-3">
          {primary.map((device) => (
            <button
              key={device.id}
              type="button"
              onClick={() => onQuickToggle(device.id)}
              className={`rounded-[var(--radius-sm)] border px-2.5 py-1 text-xs font-medium transition-colors duration-150 active:scale-[0.96] ${
                device.isOn
                  ? "border-accent/30 bg-accent-muted text-accent"
                  : "border-border bg-bg text-text-secondary hover:bg-bg-hover"
              }`}
            >
              {device.name}
            </button>
          ))}
        </div>
      ) : null}
    </article>
  );
}
