import type { Device, Room } from "@/types";

/**
 * Effective watts for one device.
 * Lights/fans scale with level; AC/TV/geyser/plug use full rated watts when on.
 */
export function devicePowerWatts(device: Device): number {
  if (!device.isOn) return 0;

  switch (device.type) {
    case "light": {
      const brightness = (device.level ?? 100) / 100;
      return device.powerWatts * brightness;
    }
    case "fan": {
      // Speed 1–5 → roughly 40%–100% of rated watts
      const speed = device.level ?? 3;
      const factor = 0.4 + (Math.min(5, Math.max(1, speed)) - 1) * 0.15;
      return device.powerWatts * factor;
    }
    default:
      return device.powerWatts;
  }
}

export function roomPowerWatts(room: Room): number {
  return room.devices.reduce((sum, d) => sum + devicePowerWatts(d), 0);
}

export function totalPowerWatts(rooms: Room[]): number {
  return rooms.reduce((sum, room) => sum + roomPowerWatts(room), 0);
}

export function countDevicesOn(rooms: Room[]): number {
  return rooms.reduce(
    (sum, room) => sum + room.devices.filter((d) => d.isOn).length,
    0
  );
}

export function averageTemperature(rooms: Room[]): number {
  if (rooms.length === 0) return 0;
  const total = rooms.reduce((sum, r) => sum + r.sensors.temperature, 0);
  return total / rooms.length;
}
