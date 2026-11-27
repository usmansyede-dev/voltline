import { totalPowerWatts } from "@/lib/power";
import type { Alert, AlertThresholds, AlertType, Room } from "@/types";

export function isNightHour(
  hour: number,
  nightStartHour: number,
  nightEndHour: number
): boolean {
  // Window that wraps midnight, e.g. 22 → 6
  if (nightStartHour === nightEndHour) return false;
  if (nightStartHour > nightEndHour) {
    return hour >= nightStartHour || hour < nightEndHour;
  }
  return hour >= nightStartHour && hour < nightEndHour;
}

function makeId(type: AlertType, key: string, now: number): string {
  // Stable-ish id so we can de-dupe the same condition firing repeatedly
  return `${type}:${key}:${Math.floor(now / 60_000)}`;
}

/**
 * Evaluate alert rules against the current home state.
 * Pure function — easy to unit test and explain in interviews.
 */
export function evaluateAlerts(
  rooms: Room[],
  thresholds: AlertThresholds,
  now: number = Date.now()
): Alert[] {
  const alerts: Alert[] = [];
  const hour = new Date(now).getHours();

  for (const room of rooms) {
    // Rule 1: temperature above threshold
    if (room.sensors.temperature > thresholds.highTemperatureC) {
      alerts.push({
        id: makeId("high_temperature", room.id, now),
        type: "high_temperature",
        message: `${room.name} temperature is ${room.sensors.temperature.toFixed(1)}°C (limit ${thresholds.highTemperatureC}°C)`,
        roomId: room.id,
        timestamp: now,
        read: false,
      });
    }

    // Rule 2: door open at night
    if (
      room.sensors.doorOpen &&
      isNightHour(hour, thresholds.nightStartHour, thresholds.nightEndHour)
    ) {
      alerts.push({
        id: makeId("door_open_night", room.id, now),
        type: "door_open_night",
        message: `${room.name} door is open at night`,
        roomId: room.id,
        timestamp: now,
        read: false,
      });
    }

    // Rule 3: geyser on longer than allowed
    for (const device of room.devices) {
      if (
        device.type === "geyser" &&
        device.isOn &&
        device.turnedOnAt != null
      ) {
        const minutesOn = (now - device.turnedOnAt) / 60_000;
        if (minutesOn >= thresholds.geyserMaxMinutes) {
          alerts.push({
            id: makeId("geyser_long_on", device.id, now),
            type: "geyser_long_on",
            message: `${device.name} in ${room.name} has been on for ${Math.floor(minutesOn)} min`,
            roomId: room.id,
            deviceId: device.id,
            timestamp: now,
            read: false,
          });
        }
      }
    }
  }

  // Rule 4: whole-home power too high
  const power = totalPowerWatts(rooms);
  if (power > thresholds.highPowerW) {
    alerts.push({
      id: makeId("high_power", "home", now),
      type: "high_power",
      message: `Home power is ${Math.round(power)} W (limit ${thresholds.highPowerW} W)`,
      timestamp: now,
      read: false,
    });
  }

  return alerts;
}

/** Merge newly triggered alerts into the existing list without duplicates. */
export function mergeAlerts(existing: Alert[], incoming: Alert[]): Alert[] {
  const seen = new Set(existing.map((a) => a.id));
  const merged = [...existing];
  for (const alert of incoming) {
    if (!seen.has(alert.id)) {
      merged.unshift(alert);
      seen.add(alert.id);
    }
  }
  // Keep the log from growing forever in localStorage
  return merged.slice(0, 200);
}
