"use client";

import { LivePowerChart } from "@/components/charts/LivePowerChart";
import { ChartCard } from "@/components/ui/ChartCard";
import { PageHeader } from "@/components/ui/PageHeader";
import { RoomCard } from "@/components/ui/RoomCard";
import { PageSkeleton } from "@/components/ui/Skeleton";
import { StatCard } from "@/components/ui/StatCard";
import { useHome } from "@/context/HomeContext";
import { estimateMonthlyBill } from "@/lib/bill";
import { formatKwh, formatRupee, formatTemp, formatWatts } from "@/lib/format";
import {
  averageTemperature,
  countDevicesOn,
  totalPowerWatts,
} from "@/lib/power";

export default function OverviewPage() {
  const {
    hydrated,
    rooms,
    settings,
    powerHistory,
    todayKwh,
    toggleDevice,
  } = useHome();

  if (!hydrated) return <PageSkeleton />;

  const power = totalPowerWatts(rooms);
  const onCount = countDevicesOn(rooms);
  const avgTemp = averageTemperature(rooms);
  const bill = estimateMonthlyBill(todayKwh, settings.rateSlabs);

  return (
    <div className="animate-fade-up space-y-6 sm:space-y-8">
      <PageHeader
        title="Overview"
        description="Live load across the home. Readings refresh every three seconds."
      />

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <StatCard
          label="Live power"
          value={formatWatts(power)}
          hint="Sum of active devices"
          accent
        />
        <StatCard
          label="Today"
          value={formatKwh(todayKwh)}
          hint="Integrated from live draw"
        />
        <StatCard
          label="Est. monthly"
          value={formatRupee(bill.totalAmount)}
          hint="From today’s pace × 30"
        />
        <StatCard
          label="Avg. temp"
          value={formatTemp(avgTemp, settings.temperatureUnit)}
          hint="Across all rooms"
        />
        <StatCard
          label="Devices on"
          value={String(onCount)}
          hint={`of ${rooms.reduce((n, r) => n + r.devices.length, 0)} total`}
        />
      </section>

      <ChartCard
        title="Live power"
        subtitle="Last two minutes · watts"
      >
        <LivePowerChart data={powerHistory} />
      </ChartCard>

      <section>
        <div className="mb-3 flex items-baseline justify-between gap-3">
          <h2 className="text-sm font-semibold tracking-tight text-text">
            Rooms
          </h2>
          <p className="text-xs text-text-muted">Tap a chip for a quick toggle</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {rooms.map((room) => (
            <RoomCard
              key={room.id}
              room={room}
              temperatureUnit={settings.temperatureUnit}
              onQuickToggle={(deviceId) => toggleDevice(room.id, deviceId)}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
