import type { BillBreakdownLine, BillResult, RateSlab } from "@/types";

/**
 * Indian-style slab electricity bill.
 *
 * Example with 250 kWh and slabs [100@3.5, 200@4.5, 300@6, ∞@8]:
 *   0–100   → 100 × 3.5 = ₹350
 *   100–200 → 100 × 4.5 = ₹450
 *   200–250 →  50 × 6.0 = ₹300
 *   total               = ₹1100
 */
export function calculateBill(
  totalKwh: number,
  slabs: RateSlab[]
): BillResult {
  if (totalKwh < 0) {
    throw new Error("totalKwh must be >= 0");
  }
  if (slabs.length === 0) {
    throw new Error("At least one rate slab is required");
  }

  const lines: BillBreakdownLine[] = [];
  let remaining = totalKwh;
  let previousCap = 0;
  let totalAmount = 0;

  for (const slab of slabs) {
    if (remaining <= 0) break;

    const cap = slab.upToKwh;
    const bandSize =
      cap === null ? remaining : Math.max(0, cap - previousCap);
    const units = Math.min(remaining, bandSize);

    if (units > 0) {
      const amount = Math.round(units * slab.ratePerKwh * 100) / 100;
      lines.push({
        fromKwh: previousCap,
        toKwh: previousCap + units,
        units: Math.round(units * 100) / 100,
        ratePerKwh: slab.ratePerKwh,
        amount,
      });
      totalAmount += amount;
      remaining -= units;
    }

    if (cap !== null) {
      previousCap = cap;
    }
  }

  return {
    totalKwh: Math.round(totalKwh * 100) / 100,
    totalAmount: Math.round(totalAmount * 100) / 100,
    lines,
  };
}

/** Rough monthly estimate from today's live kWh (assumes similar days). */
export function estimateMonthlyBill(
  todayKwh: number,
  slabs: RateSlab[],
  daysInMonth = 30
): BillResult {
  return calculateBill(todayKwh * daysInMonth, slabs);
}
