"use client";

interface SliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  onChange: (value: number) => void;
  disabled?: boolean;
}

export function Slider({
  label,
  value,
  min,
  max,
  step = 1,
  unit = "",
  onChange,
  disabled,
}: SliderProps) {
  return (
    <div className={`space-y-2 ${disabled ? "opacity-40" : ""}`}>
      <div className="flex items-baseline justify-between gap-3">
        <label className="text-xs font-medium text-text-secondary">{label}</label>
        <span className="font-mono text-sm tabular text-text">
          {value}
          {unit}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(Number(e.target.value))}
        className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-bg-muted accent-[var(--accent)] disabled:cursor-not-allowed"
      />
      <div className="flex justify-between font-mono text-[0.625rem] tabular text-text-muted">
        <span>
          {min}
          {unit}
        </span>
        <span>
          {max}
          {unit}
        </span>
      </div>
    </div>
  );
}
