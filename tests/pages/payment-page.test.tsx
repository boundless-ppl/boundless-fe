import React from "react";
import { renderToStaticMarkup } from "react-dom/server";

vi.mock("@/modules/PaymentModule", () => ({
  PaymentModule: () => <div data-testid="payment-module" />,
}));

describe("/payment page", () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it("renders PaymentModule", async () => {
    const { default: PaymentPage } = await import("@/app/payment/page");
    const html = renderToStaticMarkup(<PaymentPage />);

    expect(html).toContain('data-testid="payment-module"');
  });
});
