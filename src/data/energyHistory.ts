import { createSeededRandom } from "@/lib/seededRandom";
import type { DeviceType, EnergyDay } from "@/types";

const ROOM_IDS = [
  "living-room",
  "bedroom",
  "kitchen",
  "bathroom",
  "office",
] as const;

const DEVICE_TYPES: DeviceType[] = [
  "light",
  "fan",
  "ac",
  "tv",
  "geyser",
  "plug",
];

/** Typical share of daily kWh by room (sums to 1) */
const ROOM_WEIGHTS: Record<(typeof ROOM_IDS)[number], number> = {
  "living-room": 0.28,
  bedroom: 0.3,
  kitchen: 0.22,
  bathroom: 0.08,
  office: 0.12,
};

/** Typical share by device type (sums to 1) */
const TYPE_WEIGHTS: Record<DeviceType, number> = {
  ac: 0.45,
  geyser: 0.2,
  light: 0.08,
  fan: 0.1,
  tv: 0.07,
  plug: 0.1,
};

function formatDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/**
 * Build 30 days of fake daily energy (kWh).
 * Seed is fixed so charts look the same every reload.
 */
export function generateEnergyHistory(
  days = 30,
  seed = 42,
  endDate: Date = new Date()
): EnergyDay[] {
  const rand = createSeededRandom(seed);
  const history: EnergyDay[] = [];

  // Baseline around a typical Indian apartment's daily use
  let baseline = 8.5;

  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(endDate);
    date.setHours(12, 0, 0, 0);
    date.setDate(date.getDate() - i);

    // Small random walk + weekend bump
    baseline += (rand() - 0.5) * 0.6;
    baseline = Math.min(14, Math.max(5.5, baseline));

    const dayOfWeek = date.getDay();
    const weekendBump = dayOfWeek === 0 || dayOfWeek === 6 ? 1.2 : 0;
    const noise = (rand() - 0.5) * 1.4;
    const kWh = Math.round((baseline + weekendBump + noise) * 100) / 100;

    const byRoom: Record<string, number> = {};
    for (const id of ROOM_IDS) {
      // Add a little per-room noise while keeping weights roughly correct
      const w = ROOM_WEIGHTS[id] * (0.85 + rand() * 0.3);
      byRoom[id] = Math.round(kWh * w * 100) / 100;
    }

    // Renormalize room split so it matches total kWh
    const roomSum = Object.values(byRoom).reduce((a, b) => a + b, 0);
    for (const id of ROOM_IDS) {
      byRoom[id] = Math.round((byRoom[id] / roomSum) * kWh * 100) / 100;
    }

    const byDeviceType: Partial<Record<DeviceType, number>> = {};
    for (const type of DEVICE_TYPES) {
      const w = TYPE_WEIGHTS[type] * (0.85 + rand() * 0.3);
      byDeviceType[type] = Math.round(kWh * w * 100) / 100;
    }
    const typeSum = Object.values(byDeviceType).reduce(
      (a, b) => a + (b ?? 0),
      0
    );
    for (const type of DEVICE_TYPES) {
      byDeviceType[type] =
        Math.round(((byDeviceType[type] ?? 0) / typeSum) * kWh * 100) / 100;
    }

    history.push({
      date: formatDate(date),
      kWh,
      byRoom,
      byDeviceType,
    });
  }

  return history;
}

/** Pre-generated once at module load for a stable demo dataset */
export const ENERGY_HISTORY: EnergyDay[] = generateEnergyHistory();
