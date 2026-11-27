import { describe, expect, it } from "vitest";
import { evaluateAlerts, isNightHour } from "./alerts";
import { DEFAULT_SETTINGS } from "@/data/settings";
import type { Room } from "@/types";

const thresholds = DEFAULT_SETTINGS.alertThresholds;

function room(partial: Partial<Room> & Pick<Room, "id" | "name">): Room {
  return {
    devices: [],
    sensors: { temperature: 25, humidity: 50 },
    ...partial,
  };
}

describe("isNightHour", () => {
  it("handles a window that wraps midnight", () => {
    expect(isNightHour(23, 22, 6)).toBe(true);
    expect(isNightHour(3, 22, 6)).toBe(true);
    expect(isNightHour(12, 22, 6)).toBe(false);
  });
});

describe("evaluateAlerts", () => {
  it("flags high temperature", () => {
    const rooms = [
      room({
        id: "kitchen",
        name: "Kitchen",
        sensors: { temperature: 36.2, humidity: 55 },
      }),
    ];
    const alerts = evaluateAlerts(rooms, thresholds, Date.parse("2026-01-15T12:00:00"));
    expect(alerts.some((a) => a.type === "high_temperature")).toBe(true);
  });

  it("flags geyser on too long", () => {
    const now = Date.parse("2026-01-15T12:00:00");
    const rooms = [
      room({
        id: "bathroom",
        name: "Bathroom",
        devices: [
          {
            id: "ba-geyser",
            name: "Geyser",
            type: "geyser",
            isOn: true,
            powerWatts: 2000,
            turnedOnAt: now - 45 * 60_000,
          },
        ],
      }),
    ];
    const alerts = evaluateAlerts(rooms, thresholds, now);
    expect(alerts.some((a) => a.type === "geyser_long_on")).toBe(true);
  });

  it("flags door open at night", () => {
    const night = Date.parse("2026-01-15T23:30:00");
    const rooms = [
      room({
        id: "living-room",
        name: "Living Room",
        sensors: { temperature: 26, humidity: 50, doorOpen: true },
      }),
    ];
    const alerts = evaluateAlerts(rooms, thresholds, night);
    expect(alerts.some((a) => a.type === "door_open_night")).toBe(true);
  });

  it("flags high whole-home power", () => {
    const rooms = [
      room({
        id: "office",
        name: "Office",
        devices: [
          {
            id: "big",
            name: "Load",
            type: "ac",
            isOn: true,
            powerWatts: 3500,
          },
        ],
      }),
    ];
    const alerts = evaluateAlerts(
      rooms,
      thresholds,
      Date.parse("2026-01-15T12:00:00")
    );
    expect(alerts.some((a) => a.type === "high_power")).toBe(true);
  });

  it("stays quiet when everything is normal", () => {
    const rooms = [
      room({
        id: "bedroom",
        name: "Bedroom",
        sensors: { temperature: 24, humidity: 45, doorOpen: false },
        devices: [
          {
            id: "light",
            name: "Light",
            type: "light",
            isOn: true,
            powerWatts: 10,
            level: 50,
          },
        ],
      }),
    ];
    const alerts = evaluateAlerts(
      rooms,
      thresholds,
      Date.parse("2026-01-15T12:00:00")
    );
    expect(alerts).toHaveLength(0);
  });
});
