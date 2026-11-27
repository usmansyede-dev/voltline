"use client";

import { DailyEnergyChart, HorizontalUsageChart } from "@/components/charts/EnergyCharts";
import { ChartCard } from "@/components/ui/ChartCard";
import { PageHeader } from "@/components/ui/PageHeader";
import { PageSkeleton } from "@/components/ui/Skeleton";
import { StatCard } from "@/components/ui/StatCard";
import { useHome } from "@/context/HomeContext";
import { calculateBill, estimateMonthlyBill } from "@/lib/bill";
import { deviceTypeLabel, formatKwh, formatRupee } from "@/lib/format";
import { devicePowerWatts } from "@/lib/power";
import type { DeviceType } from "@/types";

export default function EnergyPage() {
  const { hydrated, rooms, settings, energyHistory, todayKwh } = useHome();

  if (!hydrated) return <PageSkeleton />;

  const monthKwh = energyHistory.reduce((s, d) => s + d.kWh, 0);
  const monthBill = calculateBill(monthKwh, settings.rateSlabs);
  const estimate = estimateMonthlyBill(todayKwh, settings.rateSlabs);

  const byRoomMap: Record<string, number> = {};
  const byTypeMap: Partial<Record<DeviceType, number>> = {};
  for (const day of energyHistory) {
    for (const [id, v] of Object.entries(day.byRoom)) {
      byRoomMap[id] = (byRoomMap[id] ?? 0) + v;
    }
    for (const [type, v] of Object.entries(day.byDeviceType)) {
      const t = type as DeviceType;
      byTypeMap[t] = (byTypeMap[t] ?? 0) + (v ?? 0);
    }
  }

  const roomName = (id: string) =>
    rooms.find((r) => r.id === id)?.name ?? id;

  const byRoom = Object.entries(byRoomMap)
    .map(([id, value]) => ({ name: roomName(id), value: Math.round(value * 10) / 10 }))
    .sort((a, b) => b.value - a.value);

  const byType = Object.entries(byTypeMap)
    .map(([type, value]) => ({
      name: deviceTypeLabel(type as DeviceType),
      value: Math.round((value ?? 0) * 10) / 10,
    }))
    .sort((a, b) => b.value - a.value);

  const topDevices = rooms
    .flatMap((room) =>
      room.devices.map((d) => ({
        name: d.name,
        room: room.name,
        watts: devicePowerWatts(d),
        rated: d.powerWatts,
        on: d.isOn,
      }))
    )
    .sort((a, b) => b.rated - a.rated)
    .slice(0, 5);

  return (
    <div className="animate-fade-up space-y-6 sm:space-y-8">
      <PageHeader
        title="Energy"
        description="Thirty-day history, breakdowns, and a slab-rate bill you can explain in an interview."
      />

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Today" value={formatKwh(todayKwh)} accent />
        <StatCard label="Last 30 days" value={formatKwh(monthKwh, 1)} />
        <StatCard
          label="30-day bill"
          value={formatRupee(monthBill.totalAmount)}
          hint="From history total"
        />
        <StatCard
          label="Pace estimate"
          value={formatRupee(estimate.totalAmount)}
          hint="Today × 30 days"
        />
      </section>

      <ChartCard title="Daily usage" subtitle="kWh per day · last 30 days">
        <DailyEnergyChart data={energyHistory} />
      </ChartCard>

      <div className="grid gap-4 lg:grid-cols-2">
        <ChartCard title="By room" subtitle="kWh over 30 days">
          <HorizontalUsageChart data={byRoom} />
        </ChartCard>
        <ChartCard title="By device type" subtitle="kWh over 30 days">
          <HorizontalUsageChart data={byType} />
        </ChartCard>
      </div>

      <section className="rounded-[var(--radius)] border border-border bg-bg-elevated shadow-[var(--shadow)]">
        <div className="border-b border-border px-4 py-3 sm:px-5">
          <h2 className="text-sm font-semibold tracking-tight text-text">
            Top power-hungry devices
          </h2>
          <p className="mt-0.5 text-xs text-text-muted">
            Ranked by rated watts · live draw shown when on
          </p>
        </div>
        <ul className="divide-y divide-border">
          {topDevices.map((d, i) => (
            <li
              key={`${d.room}-${d.name}`}
              className="flex items-center gap-3 px-4 py-3 sm:px-5"
            >
              <span className="w-5 font-mono text-xs tabular text-text-muted">
                {i + 1}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-text">{d.name}</p>
                <p className="text-xs text-text-muted">{d.room}</p>
              </div>
              <div className="text-right">
                <p className="font-mono text-sm tabular text-text">{d.rated} W</p>
                <p className="font-mono text-[0.6875rem] tabular text-text-muted">
                  {d.on ? `${Math.round(d.watts)} W now` : "off"}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-[var(--radius)] border border-border bg-bg-elevated shadow-[var(--shadow)]">
        <div className="border-b border-border px-4 py-3 sm:px-5">
          <h2 className="text-sm font-semibold tracking-tight text-text">
            Monthly bill · slab breakdown
          </h2>
          <p className="mt-0.5 text-xs text-text-muted">
            Applied to {formatKwh(monthKwh, 1)} from the 30-day history
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[420px] text-left text-sm">
            <thead>
              <tr className="border-b border-border text-[0.6875rem] tracking-[0.04em] text-text-muted uppercase">
                <th className="px-4 py-2.5 font-medium sm:px-5">Slab</th>
                <th className="px-4 py-2.5 font-medium sm:px-5">Units</th>
                <th className="px-4 py-2.5 font-medium sm:px-5">Rate</th>
                <th className="px-4 py-2.5 font-medium sm:px-5 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {monthBill.lines.map((line) => (
                <tr key={`${line.fromKwh}-${line.toKwh}`}>
                  <td className="px-4 py-2.5 font-mono tabular text-text-secondary sm:px-5">
                    {line.fromKwh.toFixed(0)}–{line.toKwh.toFixed(0)} kWh
                  </td>
                  <td className="px-4 py-2.5 font-mono tabular text-text sm:px-5">
                    {line.units.toFixed(1)}
                  </td>
                  <td className="px-4 py-2.5 font-mono tabular text-text-secondary sm:px-5">
                    ₹{line.ratePerKwh.toFixed(2)}
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono tabular text-text sm:px-5">
                    ₹{line.amount.toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t border-border-strong">
                <td
                  colSpan={3}
                  className="px-4 py-3 text-sm font-semibold text-text sm:px-5"
                >
                  Total
                </td>
                <td className="px-4 py-3 text-right font-mono text-sm font-semibold tabular text-accent sm:px-5">
                  {formatRupee(monthBill.totalAmount)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>
    </div>
  );
}
