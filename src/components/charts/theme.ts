"use client";

import { useEffect, useState } from "react";

/** Read CSS variables so Recharts follow light/dark theme. */
export function useChartColors() {
  const [colors, setColors] = useState({
    accent: "#0f766e",
    muted: "#8a8a82",
    border: "#d8d8d2",
    text: "#141414",
    grid: "#ecece8",
  });

  useEffect(() => {
    const read = () => {
      const s = getComputedStyle(document.documentElement);
      setColors({
        accent: s.getPropertyValue("--accent").trim() || "#0f766e",
        muted: s.getPropertyValue("--text-muted").trim() || "#8a8a82",
        border: s.getPropertyValue("--border").trim() || "#d8d8d2",
        text: s.getPropertyValue("--text").trim() || "#141414",
        grid: s.getPropertyValue("--bg-muted").trim() || "#ecece8",
      });
    };
    read();
    const obs = new MutationObserver(read);
    obs.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    return () => obs.disconnect();
  }, []);

  return colors;
}
