"use client";

import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { PowerSample } from "@/types";
import { useChartColors } from "./theme";

interface LivePowerChartProps {
  data: PowerSample[];
}

export function LivePowerChart({ data }: LivePowerChartProps) {
  const colors = useChartColors();

  const chartData = data.map((d) => ({
    watts: Math.round(d.watts),
    label: new Date(d.timestamp).toLocaleTimeString("en-IN", {
      minute: "2-digit",
      second: "2-digit",
    }),
  }));

  if (chartData.length < 2) {
    return (
      <div className="flex h-48 items-center justify-center text-sm text-text-muted">
        Collecting live samples…
      </div>
    );
  }

  return (
    <div className="h-52 w-full sm:h-56">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid stroke={colors.grid} strokeDasharray="3 3" vertical={false} />
          <XAxis
            dataKey="label"
            tick={{ fill: colors.muted, fontSize: 11 }}
            tickLine={false}
            axisLine={false}
            minTickGap={40}
          />
          <YAxis
            tick={{ fill: colors.muted, fontSize: 11 }}
            tickLine={false}
            axisLine={false}
            width={44}
          />
          <Tooltip
            contentStyle={{
              background: "var(--bg-elevated)",
              border: "1px solid var(--border)",
              borderRadius: 6,
              fontSize: 12,
              color: "var(--text)",
              boxShadow: "var(--shadow)",
            }}
            labelStyle={{ color: "var(--text-muted)" }}
            formatter={(value) => [`${value} W`, "Power"]}
          />
          <Line
            type="monotone"
            dataKey="watts"
            stroke={colors.accent}
            strokeWidth={2}
            dot={false}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
