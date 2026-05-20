import {
  resolvePackageByPlanId,
  mapPlanPricesFromPackages,
} from "@/features/payment/utils/package-mapper";
import type { SubscriptionPackage } from "@/features/payment/types/payment-api.types";

function makePackage(duration_months: number, price_amount: number): SubscriptionPackage {
  return {
    subscription_id: `pkg-${duration_months}`,
    package_key: `${duration_months}month`,
    name: `${duration_months} Month Plan`,
    description: "",
    duration_months,
    price_amount,
    normal_amount: price_amount,
    benefits: [],
  };
}

const PKG_1 = makePackage(1, 50_000);
const PKG_3 = makePackage(3, 120_000);
const PKG_6 = makePackage(6, 200_000);

describe("resolvePackageByPlanId", () => {
  describe("exact match", () => {
    it("returns the 1-month package when planId is '1month'", () => {
      expect(resolvePackageByPlanId("1month", [PKG_1, PKG_3, PKG_6])).toBe(PKG_1);
    });

    it("returns the 3-month package when planId is '3month'", () => {
      expect(resolvePackageByPlanId("3month", [PKG_1, PKG_3, PKG_6])).toBe(PKG_3);
    });

    it("returns the 6-month package when planId is '6month'", () => {
      expect(resolvePackageByPlanId("6month", [PKG_1, PKG_3, PKG_6])).toBe(PKG_6);
    });
  });

  describe("no exact match", () => {
    it("returns null for '1month' when no 1-month package exists", () => {
      expect(resolvePackageByPlanId("1month", [PKG_3, PKG_6])).toBeNull();
    });

    it("returns null for '3month' when no 3-month package exists", () => {
      expect(resolvePackageByPlanId("3month", [PKG_1, PKG_6])).toBeNull();
    });

    it("falls back to a package with duration >= 6 for '6month' when exact is missing", () => {
      const pkg12 = makePackage(12, 350_000);
      const result = resolvePackageByPlanId("6month", [PKG_1, PKG_3, pkg12]);

      expect(result).toBe(pkg12);
    });

    it("falls back to the longest package for '6month' when none has duration >= 6", () => {
      const pkg4 = makePackage(4, 150_000);
      const pkg2 = makePackage(2, 80_000);
      const result = resolvePackageByPlanId("6month", [pkg2, pkg4]);

      expect(result).toBe(pkg4);
    });

    it("returns null for '6month' when packages list is empty", () => {
      expect(resolvePackageByPlanId("6month", [])).toBeNull();
    });
  });
});

describe("mapPlanPricesFromPackages", () => {
  it("maps all three plan prices when all packages are present", () => {
    const prices = mapPlanPricesFromPackages([PKG_1, PKG_3, PKG_6]);

    expect(prices["1month"]).toBe(50_000);
    expect(prices["3month"]).toBe(120_000);
    expect(prices["6month"]).toBe(200_000);
  });

  it("returns undefined for '1month' and falls back to longest for '6month' when only 3-month package exists", () => {
    const prices = mapPlanPricesFromPackages([PKG_3]);

    expect(prices["1month"]).toBeUndefined();
    expect(prices["3month"]).toBe(120_000);
    // no exact 6-month → fallback picks the longest available (PKG_3)
    expect(prices["6month"]).toBe(120_000);
  });

  it("returns all undefined for an empty packages list", () => {
    const prices = mapPlanPricesFromPackages([]);

    expect(prices["1month"]).toBeUndefined();
    expect(prices["3month"]).toBeUndefined();
    expect(prices["6month"]).toBeUndefined();
  });

  it("uses the fallback for '6month' when exact package is missing but a longer one exists", () => {
    const pkg12 = makePackage(12, 350_000);
    const prices = mapPlanPricesFromPackages([PKG_1, PKG_3, pkg12]);

    expect(prices["6month"]).toBe(350_000);
  });
});
