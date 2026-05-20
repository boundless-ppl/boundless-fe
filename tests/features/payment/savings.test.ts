import { getSavingsLabel } from "@/features/payment/utils/savings";

describe("getSavingsLabel", () => {
  it("returns null when durationMonths is 1", () => {
    expect(getSavingsLabel(50_000, 1, 50_000)).toBeNull();
  });

  it("returns null when durationMonths is 0", () => {
    expect(getSavingsLabel(50_000, 0, 50_000)).toBeNull();
  });

  it("returns null when planPrice is 0", () => {
    expect(getSavingsLabel(0, 6, 50_000)).toBeNull();
  });

  it("returns null when baseMonthlyPrice is 0", () => {
    expect(getSavingsLabel(200_000, 6, 0)).toBeNull();
  });

  it("returns null when planPrice equals fullMonthlyTotal (no savings)", () => {
    expect(getSavingsLabel(300_000, 6, 50_000)).toBeNull();
  });

  it("returns null when planPrice exceeds fullMonthlyTotal", () => {
    expect(getSavingsLabel(400_000, 6, 50_000)).toBeNull();
  });

  it("returns null when rounded savings percent is 0", () => {
    // fullMonthlyTotal = 50_000 * 2 = 100_000, savings = 1 → 0.001% → rounds to 0
    expect(getSavingsLabel(99_999, 2, 50_000)).toBeNull();
  });

  it("returns the correct savings label for a 3-month plan", () => {
    // fullMonthlyTotal = 50_000 * 3 = 150_000, planPrice = 120_000 → saves 20%
    expect(getSavingsLabel(120_000, 3, 50_000)).toBe("Hemat 20%");
  });

  it("returns the correct savings label for a 6-month plan", () => {
    // fullMonthlyTotal = 50_000 * 6 = 300_000, planPrice = 200_000 → saves 33%
    expect(getSavingsLabel(200_000, 6, 50_000)).toBe("Hemat 33%");
  });

  it("rounds savings percent correctly", () => {
    // fullMonthlyTotal = 100_000 * 3 = 300_000, planPrice = 200_001 → ~33.33% → rounds to 33%
    expect(getSavingsLabel(200_001, 3, 100_000)).toBe("Hemat 33%");
  });
});
