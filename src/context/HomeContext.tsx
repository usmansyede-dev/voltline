"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { ENERGY_HISTORY } from "@/data/energyHistory";
import { INITIAL_ROOMS } from "@/data/rooms";
import { DEFAULT_SETTINGS } from "@/data/settings";
import { evaluateAlerts, mergeAlerts } from "@/lib/alerts";
import { totalPowerWatts } from "@/lib/power";
import {
  clearVoltlineStorage,
  loadJson,
  saveJson,
} from "@/lib/storage";
import {
  SIM_TICK_MS,
  buildSensorLogs,
  simulateTick,
  withDeviceLevel,
  withDeviceToggle,
} from "@/lib/simulator";
import type {
  Alert,
  EnergyDay,
  LogMessage,
  PowerSample,
  Room,
  Settings,
} from "@/types";

const POWER_WINDOW_MS = 2 * 60 * 1000;
const MAX_LOGS = 300;

interface HomeContextValue {
  hydrated: boolean;
  rooms: Room[];
  settings: Settings;
  alerts: Alert[];
  logs: LogMessage[];
  logsPaused: boolean;
  powerHistory: PowerSample[];
  energyHistory: EnergyDay[];
  todayKwh: number;
  unreadAlerts: number;
  setSettings: (next: Settings | ((prev: Settings) => Settings)) => void;
  toggleDevice: (roomId: string, deviceId: string) => void;
  setDeviceLevel: (roomId: string, deviceId: string, level: number) => void;
  markAlertRead: (id: string) => void;
  markAllAlertsRead: () => void;
  setLogsPaused: (paused: boolean) => void;
  clearLogs: () => void;
  resetAllData: () => void;
}

const HomeContext = createContext<HomeContextValue | null>(null);

function applyTheme(theme: Settings["theme"]) {
  const root = document.documentElement;
  root.classList.add("theme-switching");
  const preferDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  const dark = theme === "dark" || (theme === "system" && preferDark);
  root.classList.toggle("dark", dark);
  // Force reflow, then re-enable transitions
  void root.offsetHeight;
  requestAnimationFrame(() => root.classList.remove("theme-switching"));
}

export function HomeProvider({ children }: { children: ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [rooms, setRooms] = useState<Room[]>(INITIAL_ROOMS);
  const [settings, setSettingsState] = useState<Settings>(DEFAULT_SETTINGS);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [logs, setLogs] = useState<LogMessage[]>([]);
  const [logsPaused, setLogsPaused] = useState(false);
  const [powerHistory, setPowerHistory] = useState<PowerSample[]>([]);
  const [todayKwh, setTodayKwh] = useState(0);
  const lastTickRef = useRef<number>(0);
  const logsPausedRef = useRef(false);
  const roomsRef = useRef<Room[]>(INITIAL_ROOMS);
  const thresholdsRef = useRef(DEFAULT_SETTINGS.alertThresholds);

  useEffect(() => {
    logsPausedRef.current = logsPaused;
  }, [logsPaused]);

  useEffect(() => {
    roomsRef.current = rooms;
  }, [rooms]);

  useEffect(() => {
    thresholdsRef.current = settings.alertThresholds;
  }, [settings.alertThresholds]);

  // Hydrate from localStorage once on the client
  useEffect(() => {
    const savedRooms = loadJson<Room[] | null>("rooms", null);
    const savedSettings = loadJson<Settings | null>("settings", null);
    const savedAlerts = loadJson<Alert[] | null>("alerts", null);
    const savedToday = loadJson<number>("todayKwh", 0);
    const savedDay = loadJson<string | null>("todayDate", null);
    const today = new Date().toISOString().slice(0, 10);

    if (savedRooms) setRooms(savedRooms);
    if (savedSettings) setSettingsState({ ...DEFAULT_SETTINGS, ...savedSettings });
    if (savedAlerts) setAlerts(savedAlerts);

    // Seed a realistic partial-day total so Overview/Energy aren't empty on first load
    const seedToday =
      Math.round(
        (ENERGY_HISTORY[ENERGY_HISTORY.length - 1]?.kWh ?? 8) * 0.35 * 100
      ) / 100;

    if (savedDay === today && savedToday > 0) {
      setTodayKwh(savedToday);
    } else {
      setTodayKwh(seedToday);
      saveJson("todayDate", today);
      saveJson("todayKwh", seedToday);
    }

    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    applyTheme(settings.theme);
  }, [hydrated, settings.theme]);

  useEffect(() => {
    if (!hydrated) return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => {
      if (settings.theme === "system") applyTheme("system");
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [hydrated, settings.theme]);

  // Persist
  useEffect(() => {
    if (!hydrated) return;
    saveJson("rooms", rooms);
  }, [hydrated, rooms]);

  useEffect(() => {
    if (!hydrated) return;
    saveJson("settings", settings);
  }, [hydrated, settings]);

  useEffect(() => {
    if (!hydrated) return;
    saveJson("alerts", alerts);
  }, [hydrated, alerts]);

  useEffect(() => {
    if (!hydrated) return;
    saveJson("todayKwh", todayKwh);
  }, [hydrated, todayKwh]);

  // Simulation loop — keep side effects outside setState so Strict Mode
  // cannot double-append the same log keys.
  useEffect(() => {
    if (!hydrated) return;

    const tick = () => {
      const now = Date.now();
      const prevTick = lastTickRef.current || now;
      const dtHours = (now - prevTick) / 3_600_000;
      lastTickRef.current = now;

      const next = simulateTick(roomsRef.current, now);
      roomsRef.current = next;
      setRooms(next);

      const watts = totalPowerWatts(next);
      setTodayKwh((k) => k + (watts / 1000) * dtHours);
      setPowerHistory((hist) =>
        [...hist, { timestamp: now, watts }].filter(
          (s) => now - s.timestamp <= POWER_WINDOW_MS
        )
      );

      if (!logsPausedRef.current) {
        const newLogs = buildSensorLogs(next, now);
        setLogs((prevLogs) => [...newLogs, ...prevLogs].slice(0, MAX_LOGS));
      }

      setAlerts((prevAlerts) =>
        mergeAlerts(
          prevAlerts,
          evaluateAlerts(next, thresholdsRef.current, now)
        )
      );
    };

    const now = Date.now();
    setPowerHistory([{ timestamp: now, watts: totalPowerWatts(roomsRef.current) }]);
    lastTickRef.current = now;

    const id = window.setInterval(tick, SIM_TICK_MS);
    return () => window.clearInterval(id);
  }, [hydrated]);

  const setSettings = useCallback(
    (next: Settings | ((prev: Settings) => Settings)) => {
      setSettingsState(next);
    },
    []
  );

  const toggleDevice = useCallback((roomId: string, deviceId: string) => {
    setRooms((prev) => withDeviceToggle(prev, roomId, deviceId));
  }, []);

  const setDeviceLevel = useCallback(
    (roomId: string, deviceId: string, level: number) => {
      setRooms((prev) => withDeviceLevel(prev, roomId, deviceId, level));
    },
    []
  );

  const markAlertRead = useCallback((id: string) => {
    setAlerts((prev) =>
      prev.map((a) => (a.id === id ? { ...a, read: true } : a))
    );
  }, []);

  const markAllAlertsRead = useCallback(() => {
    setAlerts((prev) => prev.map((a) => ({ ...a, read: true })));
  }, []);

  const clearLogs = useCallback(() => setLogs([]), []);

  const resetAllData = useCallback(() => {
    clearVoltlineStorage();
    setRooms(INITIAL_ROOMS);
    setSettingsState(DEFAULT_SETTINGS);
    setAlerts([]);
    setLogs([]);
    setPowerHistory([]);
    setTodayKwh(0);
    saveJson("todayDate", new Date().toISOString().slice(0, 10));
    applyTheme(DEFAULT_SETTINGS.theme);
  }, []);

  const unreadAlerts = useMemo(
    () => alerts.filter((a) => !a.read).length,
    [alerts]
  );

  const value: HomeContextValue = {
    hydrated,
    rooms,
    settings,
    alerts,
    logs,
    logsPaused,
    powerHistory,
    energyHistory: ENERGY_HISTORY,
    todayKwh,
    unreadAlerts,
    setSettings,
    toggleDevice,
    setDeviceLevel,
    markAlertRead,
    markAllAlertsRead,
    setLogsPaused,
    clearLogs,
    resetAllData,
  };

  return (
    <HomeContext.Provider value={value}>{children}</HomeContext.Provider>
  );
}

export function useHome(): HomeContextValue {
  const ctx = useContext(HomeContext);
  if (!ctx) throw new Error("useHome must be used inside HomeProvider");
  return ctx;
}
