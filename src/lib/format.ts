import type { DeviceType } from "@/types";

export function formatWatts(w: number): string {
  if (w >= 1000) return `${(w / 1000).toFixed(2)} kW`;
  return `${Math.round(w)} W`;
}

export function formatKwh(kwh: number, digits = 2): string {
  return `${kwh.toFixed(digits)} kWh`;
}

export function formatRupee(amount: number): string {
  return `₹${amount.toLocaleString("en-IN", {
    maximumFractionDigits: 0,
  })}`;
}

export function formatTemp(celsius: number, unit: "C" | "F"): string {
  if (unit === "F") {
    const f = (celsius * 9) / 5 + 32;
    return `${f.toFixed(1)}°F`;
  }
  return `${celsius.toFixed(1)}°C`;
}

export function formatTime(ts: number): string {
  return new Date(ts).toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

export function formatDateShort(isoDate: string): string {
  const d = new Date(isoDate + "T12:00:00");
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

export function deviceTypeLabel(type: DeviceType): string {
  const map: Record<DeviceType, string> = {
    light: "Lights",
    fan: "Fans",
    ac: "AC",
    tv: "Displays",
    geyser: "Geysers",
    plug: "Plugs",
  };
  return map[type];
}

export function alertTypeLabel(type: string): string {
  const map: Record<string, string> = {
    high_temperature: "High temperature",
    geyser_long_on: "Geyser runtime",
    door_open_night: "Door at night",
    high_power: "High power",
  };
  return map[type] ?? type;
}
