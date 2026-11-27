"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft, Minus, Plus } from "lucide-react";
import { RoomClimateChart } from "@/components/charts/RoomClimateChart";
import { ChartCard } from "@/components/ui/ChartCard";
import { DeviceToggle } from "@/components/ui/DeviceToggle";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageSkeleton } from "@/components/ui/Skeleton";
import { Slider } from "@/components/ui/Slider";
import { StatCard } from "@/components/ui/StatCard";
import { useHome } from "@/context/HomeContext";
import { formatTemp, formatWatts } from "@/lib/format";
import { roomPowerWatts } from "@/lib/power";
import type { SensorReading } from "@/types";

export default function RoomDetailPage() {
  const params = useParams();
  const id = String(params.id);
  const {
    hydrated,
    rooms,
    settings,
    toggleDevice,
    setDeviceLevel,
  } = useHome();
  const room = rooms.find((r) => r.id === id);
  const [history, setHistory] = useState<SensorReading[]>([]);

  useEffect(() => {
    if (!room) return;
    const sample: SensorReading = {
      roomId: room.id,
      temperature: room.sensors.temperature,
      humidity: room.sensors.humidity,
      timestamp: Date.now(),
    };
    setHistory((prev) => {
      const next = [...prev, sample];
      return next.slice(-40);
    });
  }, [room?.sensors.temperature, room?.sensors.humidity, room?.id]);

  if (!hydrated) return <PageSkeleton />;

  if (!room) {
    return (
      <EmptyState
        title="Room not found"
        description="That room id is not in the seed layout. Go back to Rooms and pick one."
      />
    );
  }

  const watts = roomPowerWatts(room);
  const onCount = room.devices.filter((d) => d.isOn).length;

  return (
    <div className="animate-fade-up space-y-6">
      <div>
        <Link
          href="/rooms"
          className="mb-3 inline-flex items-center gap-1.5 text-xs font-medium text-text-secondary transition-colors duration-150 hover:text-text"
        >
          <ArrowLeft size={14} strokeWidth={2} aria-hidden />
          All rooms
        </Link>
        <h1 className="text-[1.625rem] leading-tight font-semibold tracking-[-0.02em] text-text sm:text-[1.75rem]">
          {room.name}
        </h1>
        <p className="mt-1 text-sm text-text-secondary">
          Control devices and watch live climate for this zone.
        </p>
      </div>

      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard
          label="Temperature"
          value={formatTemp(room.sensors.temperature, settings.temperatureUnit)}
          accent
        />
        <StatCard
          label="Humidity"
          value={`${room.sensors.humidity.toFixed(0)}%`}
        />
        <StatCard label="Power" value={formatWatts(watts)} />
        <StatCard
          label="Devices on"
          value={`${onCount}/${room.devices.length}`}
        />
      </section>

      {(room.sensors.motion !== undefined ||
        room.sensors.doorOpen !== undefined) && (
        <div className="flex flex-wrap gap-2">
          {room.sensors.motion !== undefined ? (
            <span className="rounded-[var(--radius-sm)] border border-border bg-bg-elevated px-2.5 py-1 text-xs text-text-secondary">
              Motion: {room.sensors.motion ? "detected" : "clear"}
            </span>
          ) : null}
          {room.sensors.doorOpen !== undefined ? (
            <span className="rounded-[var(--radius-sm)] border border-border bg-bg-elevated px-2.5 py-1 text-xs text-text-secondary">
              Door: {room.sensors.doorOpen ? "open" : "closed"}
            </span>
          ) : null}
        </div>
      )}

      <ChartCard title="Climate" subtitle="Temperature and humidity · live">
        <RoomClimateChart data={history} />
      </ChartCard>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold tracking-tight text-text">
          Devices
        </h2>
        <ul className="space-y-2">
          {room.devices.map((device) => (
            <li key={device.id} className="space-y-2">
              <DeviceToggle
                device={device}
                onToggle={() => toggleDevice(room.id, device.id)}
                trailing={
                  device.type === "ac" ? (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={!device.isOn}
                        aria-label="Decrease AC temperature"
                        onClick={() =>
                          setDeviceLevel(
                            room.id,
                            device.id,
                            Math.max(16, (device.level ?? 24) - 1)
                          )
                        }
                        className="flex size-7 items-center justify-center rounded-[var(--radius-sm)] border border-border text-text-secondary hover:bg-bg-hover disabled:opacity-40 active:scale-[0.96]"
                      >
                        <Minus size={14} strokeWidth={2} />
                      </button>
                      <span className="w-10 text-center font-mono text-xs tabular text-text">
                        {device.level ?? 24}°
                      </span>
                      <button
                        type="button"
                        disabled={!device.isOn}
                        aria-label="Increase AC temperature"
                        onClick={() =>
                          setDeviceLevel(
                            room.id,
                            device.id,
                            Math.min(30, (device.level ?? 24) + 1)
                          )
                        }
                        className="flex size-7 items-center justify-center rounded-[var(--radius-sm)] border border-border text-text-secondary hover:bg-bg-hover disabled:opacity-40 active:scale-[0.96]"
                      >
                        <Plus size={14} strokeWidth={2} />
                      </button>
                    </div>
                  ) : null
                }
              />
              {device.type === "light" ? (
                <div className="rounded-[var(--radius-sm)] border border-border bg-bg-elevated px-3 py-3">
                  <Slider
                    label="Brightness"
                    value={device.level ?? 100}
                    min={0}
                    max={100}
                    unit="%"
                    disabled={!device.isOn}
                    onChange={(v) => setDeviceLevel(room.id, device.id, v)}
                  />
                </div>
              ) : null}
              {device.type === "fan" ? (
                <div className="rounded-[var(--radius-sm)] border border-border bg-bg-elevated px-3 py-3">
                  <Slider
                    label="Fan speed"
                    value={device.level ?? 3}
                    min={1}
                    max={5}
                    disabled={!device.isOn}
                    onChange={(v) => setDeviceLevel(room.id, device.id, v)}
                  />
                </div>
              ) : null}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
