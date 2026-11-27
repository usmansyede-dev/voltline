/**
 * Core domain types for Voltline.
 * Keep these plain (no React) so you can explain them in an interview
 * as the "shape of the smart-home world" the UI renders.
 */

export type DeviceType = "light" | "fan" | "ac" | "tv" | "geyser" | "plug";

export interface Device {
  id: string;
  name: string;
  type: DeviceType;
  /** Whether the device is currently powered on */
  isOn: boolean;
  /** Rated draw in watts when fully on */
  powerWatts: number;
  /**
   * Optional control level:
   * - light: brightness 0–100
   * - ac: setpoint temperature 16–30 (°C)
   * - fan: speed 1–5
   */
  level?: number;
  /** Wall-clock ms when the device was last turned on (used by geyser alert) */
  turnedOnAt?: number | null;
}

export interface Sensors {
  temperature: number; // °C
  humidity: number; // %
  motion?: boolean;
  doorOpen?: boolean;
}

export interface Room {
  id: string;
  name: string;
  devices: Device[];
  sensors: Sensors;
}

export type AlertType =
  | "high_temperature"
  | "geyser_long_on"
  | "door_open_night"
  | "high_power";

export interface Alert {
  id: string;
  type: AlertType;
  message: string;
  roomId?: string;
  deviceId?: string;
  timestamp: number;
  read: boolean;
}

/** One electricity tariff step. `upToKwh: null` means "and above". */
export interface RateSlab {
  upToKwh: number | null;
  ratePerKwh: number; // ₹ per kWh
}

export interface AlertThresholds {
  highTemperatureC: number;
  geyserMaxMinutes: number;
  highPowerW: number;
  /** Night window for "door open at night" (24h clock) */
  nightStartHour: number;
  nightEndHour: number;
}

export interface Settings {
  rateSlabs: RateSlab[];
  temperatureUnit: "C" | "F";
  theme: "light" | "dark" | "system";
  alertThresholds: AlertThresholds;
}

/** One day in the fake 30-day energy history */
export interface EnergyDay {
  date: string; // YYYY-MM-DD
  kWh: number;
  byRoom: Record<string, number>;
  byDeviceType: Partial<Record<DeviceType, number>>;
}

export interface SensorReading {
  roomId: string;
  temperature: number;
  humidity: number;
  timestamp: number;
}

export interface PowerSample {
  timestamp: number;
  watts: number;
}

/** Looks like an MQTT-style message from an embedded device */
export interface LogMessage {
  id: string;
  topic: string;
  payload: Record<string, unknown>;
  timestamp: number;
  roomId: string;
}

export interface BillBreakdownLine {
  fromKwh: number;
  toKwh: number;
  units: number;
  ratePerKwh: number;
  amount: number;
}

export interface BillResult {
  totalKwh: number;
  totalAmount: number;
  lines: BillBreakdownLine[];
}
