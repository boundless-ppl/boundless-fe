import { paymentPlanValues } from "@/features/payment/types/payment-form.types";

describe("payment-form.types", () => {
  it("paymentPlanValues contains exactly the three supported plan ids", () => {
    expect(paymentPlanValues).toEqual(["1month", "3month", "6month"]);
  });

  it("paymentPlanValues has exactly three entries", () => {
    expect(paymentPlanValues).toHaveLength(3);
  });
});
