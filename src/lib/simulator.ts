import { totalPowerWatts } from "@/lib/power";
import type { Device, LogMessage, Room, Sensors } from "@/types";

export const SIM_TICK_MS = 3000;

/** Clamp a number into [min, max]. */
function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/** Small Gaussian-ish noise via Box–Muller (good enough for UI drift). */
function noise(scale: number): number {
  const u = Math.max(1e-9, Math.random());
  const v = Math.random();
  const z = Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  return z * scale;
}

/**
 * Ambient "outdoor/house" baseline (°C) that rooms drift toward
 * when AC is off. Slight time-of-day shape keeps it realistic.
 */
function ambientTemperatureC(now: number): number {
  const hour = new Date(now).getHours() + new Date(now).getMinutes() / 60;
  // Cooler at night, warmer mid-afternoon
  return 26 + 3 * Math.sin(((hour - 14) / 24) * Math.PI * 2);
}

function tickSensors(room: Room, now: number): Sensors {
  const ac = room.devices.find((d) => d.type === "ac");
  const ambient = ambientTemperatureC(now);
  let temperature = room.sensors.temperature;
  let humidity = room.sensors.humidity;

  if (ac?.isOn) {
    const setpoint = ac.level ?? 24;
    // Move a few tenths of a degree toward the setpoint each tick
    const delta = (setpoint - temperature) * 0.08 + noise(0.05);
    temperature += delta;
  } else {
    // Drift slowly back toward ambient
    temperature += (ambient - temperature) * 0.04 + noise(0.08);
  }

  // More devices on → a little extra heat load
  const onCount = room.devices.filter((d) => d.isOn).length;
  temperature += onCount * 0.01;

  humidity += noise(0.35);
  // AC also dries the air slightly
  if (ac?.isOn) humidity -= 0.15;

  temperature = clamp(temperature, 16, 40);
  humidity = clamp(humidity, 20, 90);

  const next: Sensors = {
    temperature: Math.round(temperature * 10) / 10,
    humidity: Math.round(humidity * 10) / 10,
  };

  if (room.sensors.motion !== undefined) {
    // ~8% chance to flip motion each tick
    next.motion =
      Math.random() < 0.08 ? !room.sensors.motion : room.sensors.motion;
  }

  if (room.sensors.doorOpen !== undefined) {
    // Doors change rarely
    next.doorOpen =
      Math.random() < 0.03 ? !room.sensors.doorOpen : room.sensors.doorOpen;
  }

  return next;
}

/**
 * One simulation step for the whole home.
 * Pure-ish: returns a new rooms array (does not mutate the input).
 */
export function simulateTick(rooms: Room[], now: number = Date.now()): Room[] {
  return rooms.map((room) => ({
    ...room,
    sensors: tickSensors(room, now),
    devices: room.devices.map((d) => ({ ...d })),
  }));
}

let logSeq = 0;

function nextLogId(now: number, slug: string, kind: string): string {
  logSeq += 1;
  return `${now}-${logSeq}-${slug}-${kind}`;
}

/**
 * Build MQTT-style log lines for the latest sensor snapshot.
 * This is the "embedded systems" story for interviews:
 * topic ≈ MQTT topic, payload ≈ JSON from a microcontroller.
 */
export function buildSensorLogs(
  rooms: Room[],
  now: number = Date.now()
): LogMessage[] {
  const logs: LogMessage[] = [];

  for (const room of rooms) {
    const slug = room.id;
    logs.push({
      id: nextLogId(now, slug, "temp"),
      topic: `home/${slug}/temp`,
      payload: { value: room.sensors.temperature, unit: "C" },
      timestamp: now,
      roomId: room.id,
    });
    logs.push({
      id: nextLogId(now, slug, "humidity"),
      topic: `home/${slug}/humidity`,
      payload: { value: room.sensors.humidity, unit: "%" },
      timestamp: now,
      roomId: room.id,
    });

    if (room.sensors.motion !== undefined) {
      logs.push({
        id: nextLogId(now, slug, "motion"),
        topic: `home/${slug}/motion`,
        payload: { detected: room.sensors.motion },
        timestamp: now,
        roomId: room.id,
      });
    }

    if (room.sensors.doorOpen !== undefined) {
      logs.push({
        id: nextLogId(now, slug, "door"),
        topic: `home/${slug}/door`,
        payload: { open: room.sensors.doorOpen },
        timestamp: now,
        roomId: room.id,
      });
    }
  }

  logs.push({
    id: nextLogId(now, "home", "power"),
    topic: "home/power",
    payload: { value: Math.round(totalPowerWatts(rooms)), unit: "W" },
    timestamp: now,
    roomId: "home",
  });

  return logs;
}

/** Helper used when toggling devices from the UI later. */
export function withDeviceToggle(
  rooms: Room[],
  roomId: string,
  deviceId: string,
  now: number = Date.now()
): Room[] {
  return rooms.map((room) => {
    if (room.id !== roomId) return room;
    return {
      ...room,
      devices: room.devices.map((device) => {
        if (device.id !== deviceId) return device;
        const isOn = !device.isOn;
        return {
          ...device,
          isOn,
          turnedOnAt:
            device.type === "geyser" ? (isOn ? now : null) : device.turnedOnAt,
        };
      }),
    };
  });
}

export function withDeviceLevel(
  rooms: Room[],
  roomId: string,
  deviceId: string,
  level: number
): Room[] {
  return rooms.map((room) => {
    if (room.id !== roomId) return room;
    return {
      ...room,
      devices: room.devices.map((device) =>
        device.id === deviceId ? { ...device, level } : device
      ),
    };
  });
}

export function findDevice(
  rooms: Room[],
  roomId: string,
  deviceId: string
): Device | undefined {
  return rooms
    .find((r) => r.id === roomId)
    ?.devices.find((d) => d.id === deviceId);
}
