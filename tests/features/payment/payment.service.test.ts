import { setupMockBrowserEnv } from "../../utils/mock-browser-env";

process.env.NEXT_PUBLIC_API_BASE_URL = "http://test-api.example.com";

const fetchMock = vi.fn();
vi.stubGlobal("fetch", fetchMock);

const getAuthTokenMock = vi.fn();
vi.mock("@/features/auth/services/auth.service", () => ({
  getAuthToken: () => getAuthTokenMock(),
}));

// ─── Helpers ─────────────────────────────────────────────────────────────────

const BASE = process.env.NEXT_PUBLIC_API_BASE_URL;

function jsonResponse(body: unknown, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    statusText: status === 200 ? "OK" : "Error",
    headers: { get: () => "application/json" },
    json: vi.fn().mockResolvedValue(body),
  };
}

function nonJsonResponse(status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    statusText: "OK",
    headers: { get: () => "text/html" },
    json: vi.fn(),
  };
}

// ─────────────────────────────────────────────────────────────────────────────

describe("payment.service", () => {
  beforeEach(() => {
    setupMockBrowserEnv();
    vi.resetModules();
    fetchMock.mockReset();
    getAuthTokenMock.mockReset();
  });

  // ── getSubscriptionPackages ────────────────────────────────────────────────

  describe("getSubscriptionPackages", () => {
    it("calls GET /subscriptions/packages and returns data on success", async () => {
      const packages = { packages: [{ subscription_id: "pkg-1" }] };
      fetchMock.mockResolvedValue(jsonResponse(packages));

      const { getSubscriptionPackages } = await import(
        "@/features/payment/services/payment.service"
      );
      const result = await getSubscriptionPackages();

      expect(fetchMock).toHaveBeenCalledWith(
        `${BASE}/subscriptions/packages`,
        expect.objectContaining({ method: "GET", cache: "no-store" }),
      );
      expect(result).toEqual({ data: packages, error: null });
    });

    it("returns error message from response body on non-ok response", async () => {
      fetchMock.mockResolvedValue(
        jsonResponse({ error: "service unavailable" }, 503),
      );

      const { getSubscriptionPackages } = await import(
        "@/features/payment/services/payment.service"
      );
      const result = await getSubscriptionPackages();

      expect(result.data).toBeNull();
      expect(result.error).toBe("service unavailable");
    });

    it("falls back to message field when error field is absent", async () => {
      fetchMock.mockResolvedValue(
        jsonResponse({ message: "too many requests" }, 429),
      );

      const { getSubscriptionPackages } = await import(
        "@/features/payment/services/payment.service"
      );
      const result = await getSubscriptionPackages();

      expect(result.error).toBe("too many requests");
    });

    it("falls back to HTTP status text when body has no error or message", async () => {
      fetchMock.mockResolvedValue(
        jsonResponse({}, 500),
      );

      const { getSubscriptionPackages } = await import(
        "@/features/payment/services/payment.service"
      );
      const result = await getSubscriptionPackages();

      expect(result.error).toBe("HTTP 500: Error");
    });

    it("returns error when response is not JSON", async () => {
      fetchMock.mockResolvedValue(nonJsonResponse(200));

      const { getSubscriptionPackages } = await import(
        "@/features/payment/services/payment.service"
      );
      const result = await getSubscriptionPackages();

      expect(result.data).toBeNull();
      expect(result.error).toBe("Server returned an unexpected response.");
    });

    it("returns network error when fetch throws", async () => {
      fetchMock.mockRejectedValue(new Error("Connection refused"));

      const { getSubscriptionPackages } = await import(
        "@/features/payment/services/payment.service"
      );
      const result = await getSubscriptionPackages();

      expect(result.data).toBeNull();
      expect(result.error).toBe("Network error. Please try again.");
    });

    it("falls back to HTTP status text when non-JSON body is returned on non-ok response (line 16 false branch)", async () => {
      fetchMock.mockResolvedValue({
        ok: false,
        status: 503,
        statusText: "Service Unavailable",
        headers: { get: () => "text/html" },
        json: vi.fn(),
      });

      const { getSubscriptionPackages } = await import(
        "@/features/payment/services/payment.service"
      );
      const result = await getSubscriptionPackages();

      expect(result.data).toBeNull();
      expect(result.error).toBe("HTTP 503: Service Unavailable");
    });

    it("treats null content-type header as non-JSON and returns unexpected response error (line 30 ?? branch)", async () => {
      fetchMock.mockResolvedValue({
        ok: true,
        status: 200,
        statusText: "OK",
        headers: { get: () => null },
        json: vi.fn(),
      });

      const { getSubscriptionPackages } = await import(
        "@/features/payment/services/payment.service"
      );
      const result = await getSubscriptionPackages();

      expect(result.data).toBeNull();
      expect(result.error).toBe("Server returned an unexpected response.");
    });

    it("returns unexpected response error when JSON parsing throws (line 38 catch branch)", async () => {
      fetchMock.mockResolvedValue({
        ok: true,
        status: 200,
        statusText: "OK",
        headers: { get: () => "application/json" },
        json: vi.fn().mockRejectedValue(new Error("Unexpected token")),
      });

      const { getSubscriptionPackages } = await import(
        "@/features/payment/services/payment.service"
      );
      const result = await getSubscriptionPackages();

      expect(result.data).toBeNull();
      expect(result.error).toBe("Server returned an unexpected response.");
    });
  });

  // ── createPayment ──────────────────────────────────────────────────────────

  describe("createPayment", () => {
    const payload = { planId: "1month", duration_months: 1, amount: 50_000 };

    it("returns authentication error when no token", async () => {
      getAuthTokenMock.mockReturnValue(null);

      const { createPayment } = await import(
        "@/features/payment/services/payment.service"
      );
      const result = await createPayment(payload);

      expect(result).toEqual({ data: null, error: "authentication failed" });
      expect(fetchMock).not.toHaveBeenCalled();
    });

    it("calls POST /payments with auth header and JSON body on success", async () => {
      getAuthTokenMock.mockReturnValue({ accessToken: "tok-pay", refreshToken: "ref" });
      const summary = { payment_id: "pay-1", status: "pending" };
      fetchMock.mockResolvedValue(jsonResponse(summary));

      const { createPayment } = await import(
        "@/features/payment/services/payment.service"
      );
      const result = await createPayment(payload);

      expect(fetchMock).toHaveBeenCalledWith(
        `${BASE}/payments`,
        expect.objectContaining({
          method: "POST",
          body: JSON.stringify(payload),
          headers: expect.objectContaining({ Authorization: "Bearer tok-pay" }),
        }),
      );
      expect(result).toEqual({ data: summary, error: null });
    });

    it("returns error on non-ok response", async () => {
      getAuthTokenMock.mockReturnValue({ accessToken: "tok", refreshToken: "ref" });
      fetchMock.mockResolvedValue(jsonResponse({ error: "invalid amount" }, 400));

      const { createPayment } = await import(
        "@/features/payment/services/payment.service"
      );
      const result = await createPayment(payload);

      expect(result.data).toBeNull();
      expect(result.error).toBe("invalid amount");
    });
  });

  // ── getPaymentDetail ───────────────────────────────────────────────────────

  describe("getPaymentDetail", () => {
    it("returns authentication error when no token", async () => {
      getAuthTokenMock.mockReturnValue(null);

      const { getPaymentDetail } = await import(
        "@/features/payment/services/payment.service"
      );
      const result = await getPaymentDetail("pay-99");

      expect(result).toEqual({ data: null, error: "authentication failed" });
      expect(fetchMock).not.toHaveBeenCalled();
    });

    it("calls GET /payments/:id with auth header on success", async () => {
      getAuthTokenMock.mockReturnValue({ accessToken: "tok-detail", refreshToken: "ref" });
      const detail = { payment_id: "pay-99", status: "success" };
      fetchMock.mockResolvedValue(jsonResponse(detail));

      const { getPaymentDetail } = await import(
        "@/features/payment/services/payment.service"
      );
      const result = await getPaymentDetail("pay-99");

      expect(fetchMock).toHaveBeenCalledWith(
        `${BASE}/payments/pay-99`,
        expect.objectContaining({
          method: "GET",
          headers: expect.objectContaining({ Authorization: "Bearer tok-detail" }),
        }),
      );
      expect(result).toEqual({ data: detail, error: null });
    });

    it("returns error on non-ok response", async () => {
      getAuthTokenMock.mockReturnValue({ accessToken: "tok", refreshToken: "ref" });
      fetchMock.mockResolvedValue(jsonResponse({ error: "not found" }, 404));

      const { getPaymentDetail } = await import(
        "@/features/payment/services/payment.service"
      );
      const result = await getPaymentDetail("pay-missing");

      expect(result.data).toBeNull();
      expect(result.error).toBe("not found");
    });
  });

  // ── uploadPaymentProof ─────────────────────────────────────────────────────

  describe("uploadPaymentProof", () => {
    it("returns authentication error when no token", async () => {
      getAuthTokenMock.mockReturnValue(null);

      const { uploadPaymentProof } = await import(
        "@/features/payment/services/payment.service"
      );
      const file = new File(["x"], "proof.jpg");
      const result = await uploadPaymentProof("pay-1", file);

      expect(result).toEqual({ data: null, error: "authentication failed" });
      expect(fetchMock).not.toHaveBeenCalled();
    });

    it("calls POST /payments/:id/proof with FormData and auth header", async () => {
      getAuthTokenMock.mockReturnValue({ accessToken: "tok-proof", refreshToken: "ref" });
      const proof = { document_id: "doc-1" };
      fetchMock.mockResolvedValue(jsonResponse(proof));

      const { uploadPaymentProof } = await import(
        "@/features/payment/services/payment.service"
      );
      const file = new File(["img"], "receipt.png", { type: "image/png" });
      const result = await uploadPaymentProof("pay-7", file);

      expect(fetchMock).toHaveBeenCalledWith(
        `${BASE}/payments/pay-7/proof`,
        expect.objectContaining({
          method: "POST",
          headers: expect.objectContaining({ Authorization: "Bearer tok-proof" }),
        }),
      );
      const body: FormData = fetchMock.mock.calls[0][1].body;
      expect(body).toBeInstanceOf(FormData);
      expect(body.get("file")).toBe(file);
      expect(result).toEqual({ data: proof, error: null });
    });

    it("returns error on non-ok response", async () => {
      getAuthTokenMock.mockReturnValue({ accessToken: "tok", refreshToken: "ref" });
      fetchMock.mockResolvedValue(jsonResponse({ error: "file too large" }, 413));

      const { uploadPaymentProof } = await import(
        "@/features/payment/services/payment.service"
      );
      const result = await uploadPaymentProof("pay-1", new File(["x"], "f.jpg"));

      expect(result.data).toBeNull();
      expect(result.error).toBe("file too large");
    });
  });
});
