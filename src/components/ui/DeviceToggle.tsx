"use client";

import type { Device } from "@/types";
import { StatusDot } from "./StatusDot";

interface DeviceToggleProps {
  device: Device;
  onToggle: () => void;
  trailing?: React.ReactNode;
}

export function DeviceToggle({ device, onToggle, trailing }: DeviceToggleProps) {
  return (
    <div className="flex items-center gap-3 rounded-[var(--radius-sm)] border border-border bg-bg-elevated px-3 py-2.5 transition-colors duration-150 hover:bg-bg-hover">
      <button
        type="button"
        onClick={onToggle}
        className="flex min-w-0 flex-1 items-center gap-3 text-left active:scale-[0.96]"
        aria-pressed={device.isOn}
      >
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-medium text-text">
            {device.name}
          </span>
          <span className="mt-0.5 flex items-center gap-2">
            <StatusDot on={device.isOn} label={device.isOn ? "On" : "Off"} />
            <span className="font-mono text-[0.6875rem] tabular text-text-muted">
              {device.isOn ? `${device.powerWatts} W` : "—"}
            </span>
          </span>
        </span>
      </button>
      {trailing}
      <button
        type="button"
        role="switch"
        aria-checked={device.isOn}
        aria-label={`Turn ${device.name} ${device.isOn ? "off" : "on"}`}
        onClick={onToggle}
        className={`relative h-6 w-11 shrink-0 rounded-full transition-colors duration-150 active:scale-[0.96] ${
          device.isOn ? "bg-accent" : "bg-border-strong"
        }`}
      >
        <span
          className={`absolute top-0.5 left-0.5 size-5 rounded-full bg-white shadow-sm transition-transform duration-150 ease-[cubic-bezier(0.2,0,0,1)] ${
            device.isOn ? "translate-x-5" : "translate-x-0"
          }`}
        />
      </button>
    </div>
  );
}
