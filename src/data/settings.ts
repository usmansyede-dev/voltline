import type { Settings } from "@/types";

/**
 * Default settings. Slab rates are rough residential-style ₹/kWh
 * numbers you can change on the Settings page later.
 */
export const DEFAULT_SETTINGS: Settings = {
  rateSlabs: [
    { upToKwh: 100, ratePerKwh: 3.5 },
    { upToKwh: 200, ratePerKwh: 4.5 },
    { upToKwh: 300, ratePerKwh: 6.0 },
    { upToKwh: null, ratePerKwh: 8.0 },
  ],
  temperatureUnit: "C",
  theme: "system",
  alertThresholds: {
    highTemperatureC: 35,
    geyserMaxMinutes: 30,
    highPowerW: 3000,
    nightStartHour: 22,
    nightEndHour: 6,
  },
};
