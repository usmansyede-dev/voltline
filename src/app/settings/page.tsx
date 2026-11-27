"use client";

import { useState } from "react";
import Link from "next/link";
import { PageHeader } from "@/components/ui/PageHeader";
import { PageSkeleton } from "@/components/ui/Skeleton";
import { useHome } from "@/context/HomeContext";
import type { RateSlab, Settings } from "@/types";

export default function SettingsPage() {
  const { hydrated, settings, setSettings, resetAllData } = useHome();
  const [confirmReset, setConfirmReset] = useState(false);

  if (!hydrated) return <PageSkeleton />;

  const update = (patch: Partial<Settings>) =>
    setSettings((prev) => ({ ...prev, ...patch }));

  const updateThreshold = (
    key: keyof Settings["alertThresholds"],
    value: number
  ) =>
    setSettings((prev) => ({
      ...prev,
      alertThresholds: { ...prev.alertThresholds, [key]: value },
    }));

  const updateSlab = (index: number, patch: Partial<RateSlab>) => {
    setSettings((prev) => {
      const slabs = prev.rateSlabs.map((s, i) =>
        i === index ? { ...s, ...patch } : s
      );
      return { ...prev, rateSlabs: slabs };
    });
  };

  return (
    <div className="animate-fade-up mx-auto max-w-2xl space-y-8">
      <PageHeader
        title="Settings"
        description="Tariffs, alert limits, units, and appearance. Everything stays in this browser."
      />

      <SettingsSection
        title="Appearance"
        description="Theme applies immediately. System follows your OS preference."
      >
        <Segmented
          value={settings.theme}
          options={[
            { value: "light", label: "Light" },
            { value: "dark", label: "Dark" },
            { value: "system", label: "System" },
          ]}
          onChange={(theme) => update({ theme: theme as Settings["theme"] })}
        />
      </SettingsSection>

      <SettingsSection
        title="Temperature unit"
        description="Affects Overview, Rooms, and room detail."
      >
        <Segmented
          value={settings.temperatureUnit}
          options={[
            { value: "C", label: "Celsius" },
            { value: "F", label: "Fahrenheit" },
          ]}
          onChange={(u) =>
            update({ temperatureUnit: u as Settings["temperatureUnit"] })
          }
        />
      </SettingsSection>

      <SettingsSection
        title="Electricity rate slabs"
        description="₹ per kWh. Last slab with empty “up to” means open-ended."
      >
        <ul className="space-y-3">
          {settings.rateSlabs.map((slab, i) => (
            <li
              key={i}
              className="grid grid-cols-2 gap-3 rounded-[var(--radius-sm)] border border-border bg-bg p-3"
            >
              <Field label="Up to (kWh)">
                <input
                  type="number"
                  inputMode="decimal"
                  className="w-full rounded-[var(--radius-sm)] border border-border bg-bg-elevated px-3 py-2 text-base tabular text-text outline-none focus:border-accent focus:ring-2 focus:ring-accent-muted sm:text-sm"
                  placeholder="∞"
                  value={slab.upToKwh ?? ""}
                  onChange={(e) => {
                    const raw = e.target.value;
                    updateSlab(i, {
                      upToKwh: raw === "" ? null : Number(raw),
                    });
                  }}
                />
              </Field>
              <Field label="Rate (₹/kWh)">
                <input
                  type="number"
                  inputMode="decimal"
                  step="0.1"
                  className="w-full rounded-[var(--radius-sm)] border border-border bg-bg-elevated px-3 py-2 text-base tabular text-text outline-none focus:border-accent focus:ring-2 focus:ring-accent-muted sm:text-sm"
                  value={slab.ratePerKwh}
                  onChange={(e) =>
                    updateSlab(i, { ratePerKwh: Number(e.target.value) })
                  }
                />
              </Field>
            </li>
          ))}
        </ul>
      </SettingsSection>

      <SettingsSection
        title="Alert thresholds"
        description="Rules evaluate on every simulation tick."
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="High temperature (°C)">
            <input
              type="number"
              className="w-full rounded-[var(--radius-sm)] border border-border bg-bg-elevated px-3 py-2 text-base tabular text-text outline-none focus:border-accent focus:ring-2 focus:ring-accent-muted sm:text-sm"
              value={settings.alertThresholds.highTemperatureC}
              onChange={(e) =>
                updateThreshold("highTemperatureC", Number(e.target.value))
              }
            />
          </Field>
          <Field label="Geyser max (minutes)">
            <input
              type="number"
              className="w-full rounded-[var(--radius-sm)] border border-border bg-bg-elevated px-3 py-2 text-base tabular text-text outline-none focus:border-accent focus:ring-2 focus:ring-accent-muted sm:text-sm"
              value={settings.alertThresholds.geyserMaxMinutes}
              onChange={(e) =>
                updateThreshold("geyserMaxMinutes", Number(e.target.value))
              }
            />
          </Field>
          <Field label="High power (W)">
            <input
              type="number"
              className="w-full rounded-[var(--radius-sm)] border border-border bg-bg-elevated px-3 py-2 text-base tabular text-text outline-none focus:border-accent focus:ring-2 focus:ring-accent-muted sm:text-sm"
              value={settings.alertThresholds.highPowerW}
              onChange={(e) =>
                updateThreshold("highPowerW", Number(e.target.value))
              }
            />
          </Field>
          <Field label="Night starts (hour 0–23)">
            <input
              type="number"
              min={0}
              max={23}
              className="w-full rounded-[var(--radius-sm)] border border-border bg-bg-elevated px-3 py-2 text-base tabular text-text outline-none focus:border-accent focus:ring-2 focus:ring-accent-muted sm:text-sm"
              value={settings.alertThresholds.nightStartHour}
              onChange={(e) =>
                updateThreshold("nightStartHour", Number(e.target.value))
              }
            />
          </Field>
          <Field label="Night ends (hour 0–23)">
            <input
              type="number"
              min={0}
              max={23}
              className="w-full rounded-[var(--radius-sm)] border border-border bg-bg-elevated px-3 py-2 text-base tabular text-text outline-none focus:border-accent focus:ring-2 focus:ring-accent-muted sm:text-sm"
              value={settings.alertThresholds.nightEndHour}
              onChange={(e) =>
                updateThreshold("nightEndHour", Number(e.target.value))
              }
            />
          </Field>
        </div>
      </SettingsSection>

      <SettingsSection
        title="Message logs"
        description="MQTT-style traffic from the simulator."
      >
        <Link
          href="/logs"
          className="inline-flex rounded-[var(--radius-sm)] border border-border bg-bg-elevated px-3 py-2 text-sm font-medium text-accent transition-colors duration-150 hover:bg-bg-hover active:scale-[0.96]"
        >
          Open logs
        </Link>
      </SettingsSection>

      <SettingsSection
        title="Reset"
        description="Clears localStorage and restores seed rooms, settings, and alerts."
      >
        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="rounded-[var(--radius-sm)] border border-danger/30 bg-danger-muted px-3 py-2 text-sm font-medium text-danger transition-colors duration-150 hover:opacity-90 active:scale-[0.96]"
          >
            Reset all data
          </button>
        ) : (
          <div className="flex flex-wrap items-center gap-2">
            <p className="w-full text-sm text-text-secondary">
              This cannot be undone in this browser. Continue?
            </p>
            <button
              type="button"
              onClick={() => {
                resetAllData();
                setConfirmReset(false);
              }}
              className="rounded-[var(--radius-sm)] bg-danger px-3 py-2 text-sm font-medium text-white active:scale-[0.96]"
            >
              Yes, reset
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="rounded-[var(--radius-sm)] border border-border px-3 py-2 text-sm font-medium text-text-secondary hover:bg-bg-hover active:scale-[0.96]"
            >
              Cancel
            </button>
          </div>
        )}
      </SettingsSection>
    </div>
  );
}

function SettingsSection({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <section className="space-y-3">
      <div>
        <h2 className="text-sm font-semibold tracking-tight text-text">{title}</h2>
        <p className="mt-0.5 text-xs leading-relaxed text-pretty text-text-muted">
          {description}
        </p>
      </div>
      {children}
    </section>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block space-y-1.5">
      <span className="text-[0.6875rem] font-medium text-text-secondary">
        {label}
      </span>
      {children}
    </label>
  );
}

function Segmented({
  value,
  options,
  onChange,
}: {
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
}) {
  return (
    <div className="inline-flex rounded-[var(--radius-sm)] border border-border bg-bg p-0.5">
      {options.map((opt) => {
        const active = value === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            className={`rounded-[5px] px-3 py-1.5 text-xs font-medium transition-colors duration-150 active:scale-[0.96] ${
              active
                ? "bg-bg-elevated text-text shadow-[var(--shadow)]"
                : "text-text-muted hover:text-text"
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
