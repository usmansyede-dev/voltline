"use client";

import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { SensorReading } from "@/types";
import { useChartColors } from "./theme";

interface RoomClimateChartProps {
  data: SensorReading[];
}

export function RoomClimateChart({ data }: RoomClimateChartProps) {
  const colors = useChartColors();

  const chartData = data.map((d) => ({
    label: new Date(d.timestamp).toLocaleTimeString("en-IN", {
      minute: "2-digit",
      second: "2-digit",
    }),
    temperature: d.temperature,
    humidity: d.humidity,
  }));

  if (chartData.length < 2) {
    return (
      <div className="flex h-48 items-center justify-center text-sm text-text-muted">
        Collecting climate samples…
      </div>
    );
  }

  return (
    <div className="h-56 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid stroke={colors.grid} strokeDasharray="3 3" vertical={false} />
          <XAxis
            dataKey="label"
            tick={{ fill: colors.muted, fontSize: 11 }}
            tickLine={false}
            axisLine={false}
            minTickGap={36}
          />
          <YAxis
            yAxisId="temp"
            tick={{ fill: colors.muted, fontSize: 11 }}
            tickLine={false}
            axisLine={false}
            width={36}
            domain={["auto", "auto"]}
          />
          <YAxis
            yAxisId="hum"
            orientation="right"
            tick={{ fill: colors.muted, fontSize: 11 }}
            tickLine={false}
            axisLine={false}
            width={36}
            domain={[0, 100]}
          />
          <Tooltip
            contentStyle={{
              background: "var(--bg-elevated)",
              border: "1px solid var(--border)",
              borderRadius: 6,
              fontSize: 12,
              color: "var(--text)",
            }}
            formatter={(value, name) => [
              name === "temperature" ? `${value}°C` : `${value}%`,
              name === "temperature" ? "Temp" : "Humidity",
            ]}
          />
          <Legend
            wrapperStyle={{ fontSize: 12, color: colors.muted }}
            formatter={(value) =>
              value === "temperature" ? "Temperature °C" : "Humidity %"
            }
          />
          <Line
            yAxisId="temp"
            type="monotone"
            dataKey="temperature"
            stroke={colors.accent}
            strokeWidth={2}
            dot={false}
            isAnimationActive={false}
          />
          <Line
            yAxisId="hum"
            type="monotone"
            dataKey="humidity"
            stroke="var(--chart-4)"
            strokeWidth={2}
            dot={false}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
