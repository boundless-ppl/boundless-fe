const validatePaymentProofFileMock = vi.fn();

vi.mock("@/lib/file-validation", () => ({
  validatePaymentProofFile: (...args: unknown[]) =>
    validatePaymentProofFileMock(...args),
}));

describe("paymentFormSchema", () => {
  beforeEach(() => {
    vi.resetModules();
    validatePaymentProofFileMock.mockReset();
  });

  function makeFile(name = "receipt.jpg", type = "image/jpeg", size = 100_000): File {
    const blob = new Blob(["x".repeat(size)], { type });
    return new File([blob], name, { type });
  }

  it("passes with a valid planId and a valid file", async () => {
    validatePaymentProofFileMock.mockReturnValue({ isValid: true });

    const { paymentFormSchema } = await import(
      "@/features/payment/schemas/payment-form.schema"
    );
    const result = paymentFormSchema.safeParse({
      planId: "1month",
      receiptFile: makeFile(),
    });

    expect(result.success).toBe(true);
  });

  it("fails when receiptFile is null", async () => {
    const { paymentFormSchema } = await import(
      "@/features/payment/schemas/payment-form.schema"
    );
    const result = paymentFormSchema.safeParse({
      planId: "3month",
      receiptFile: null,
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      const messages = result.error.flatten().fieldErrors.receiptFile;
      expect(messages).toContain("Upload bukti transfer terlebih dahulu.");
    }
  });

  it("fails when validatePaymentProofFile returns an error", async () => {
    validatePaymentProofFileMock.mockReturnValue({
      isValid: false,
      error: "Ukuran file terlalu besar.",
    });

    const { paymentFormSchema } = await import(
      "@/features/payment/schemas/payment-form.schema"
    );
    const result = paymentFormSchema.safeParse({
      planId: "6month",
      receiptFile: makeFile(),
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      const messages = result.error.flatten().fieldErrors.receiptFile;
      expect(messages).toContain("Ukuran file terlalu besar.");
    }
  });

  it("uses the fallback message when validation error is undefined", async () => {
    validatePaymentProofFileMock.mockReturnValue({
      isValid: false,
      error: undefined,
    });

    const { paymentFormSchema } = await import(
      "@/features/payment/schemas/payment-form.schema"
    );
    const result = paymentFormSchema.safeParse({
      planId: "1month",
      receiptFile: makeFile(),
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      const messages = result.error.flatten().fieldErrors.receiptFile;
      expect(messages).toContain("Format atau ukuran file tidak valid.");
    }
  });

  it("fails when planId is not a valid enum value", async () => {
    const { paymentFormSchema } = await import(
      "@/features/payment/schemas/payment-form.schema"
    );
    const result = paymentFormSchema.safeParse({
      planId: "12month",
      receiptFile: makeFile(),
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.flatten().fieldErrors.planId).toBeDefined();
    }
  });

  it("all three valid planId values are accepted", async () => {
    validatePaymentProofFileMock.mockReturnValue({ isValid: true });

    const { paymentFormSchema } = await import(
      "@/features/payment/schemas/payment-form.schema"
    );
    for (const planId of ["1month", "3month", "6month"]) {
      const result = paymentFormSchema.safeParse({ planId, receiptFile: makeFile() });
      expect(result.success).toBe(true);
    }
  });
});
