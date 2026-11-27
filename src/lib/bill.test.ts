import { describe, expect, it } from "vitest";
import { calculateBill, estimateMonthlyBill } from "./bill";
import type { RateSlab } from "@/types";

const SLABS: RateSlab[] = [
  { upToKwh: 100, ratePerKwh: 3.5 },
  { upToKwh: 200, ratePerKwh: 4.5 },
  { upToKwh: 300, ratePerKwh: 6.0 },
  { upToKwh: null, ratePerKwh: 8.0 },
];

describe("calculateBill", () => {
  it("returns zero for zero usage", () => {
    const result = calculateBill(0, SLABS);
    expect(result.totalAmount).toBe(0);
    expect(result.lines).toHaveLength(0);
  });

  it("bills a single slab for 80 kWh", () => {
    const result = calculateBill(80, SLABS);
    expect(result.lines).toHaveLength(1);
    expect(result.lines[0]).toMatchObject({
      units: 80,
      ratePerKwh: 3.5,
      amount: 280,
    });
    expect(result.totalAmount).toBe(280);
  });

  it("splits 250 kWh across three slabs", () => {
    // 100×3.5 + 100×4.5 + 50×6 = 350 + 450 + 300 = 1100
    const result = calculateBill(250, SLABS);
    expect(result.lines).toHaveLength(3);
    expect(result.totalAmount).toBe(1100);
    expect(result.lines[2].units).toBe(50);
  });

  it("uses the open-ended slab above 300", () => {
    // 100×3.5 + 100×4.5 + 100×6 + 50×8 = 350+450+600+400 = 1800
    const result = calculateBill(350, SLABS);
    expect(result.lines).toHaveLength(4);
    expect(result.totalAmount).toBe(1800);
  });

  it("rejects negative usage", () => {
    expect(() => calculateBill(-1, SLABS)).toThrow();
  });
});

describe("estimateMonthlyBill", () => {
  it("scales today usage by days in month", () => {
    const result = estimateMonthlyBill(10, SLABS, 30);
    expect(result.totalKwh).toBe(300);
    expect(result.totalAmount).toBe(1400);
  });
});
