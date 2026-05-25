describe("API_CONFIG", () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it("uses NEXT_PUBLIC_API_BASE_URL when provided", async () => {
    process.env.NEXT_PUBLIC_API_BASE_URL = "https://api.example.com";

    const { API_CONFIG } = await import("@/lib/api-config");

    expect(API_CONFIG.BASE_URL).toBe("https://api.example.com");
    expect(API_CONFIG.ENDPOINTS.AUTH.LOGIN).toBe("/auth/login");
    expect(API_CONFIG.ENDPOINTS.UNIVERSITIES.BY_ID("42")).toBe("/universities/42");
    expect(API_CONFIG.ENDPOINTS.RECOMMENDATIONS.SUBMISSION_BY_ID("abc")).toBe(
      "/recommendations/submissions/abc"
    );
    expect(API_CONFIG.HEADERS.CONTENT_TYPE_JSON).toBe("application/json");
  });

  it("falls back to localhost when NEXT_PUBLIC_API_BASE_URL is missing", async () => {
    delete process.env.NEXT_PUBLIC_API_BASE_URL;

    const { API_CONFIG } = await import("@/lib/api-config");

    expect(API_CONFIG.BASE_URL).toBe("http://localhost:8080");
    expect(API_CONFIG.HEADERS.CONTENT_TYPE_MULTIPART).toBe("multipart/form-data");
  });

  it("provides dream-tracker endpoint functions", async () => {
    process.env.NEXT_PUBLIC_API_BASE_URL = "https://api.example.com";

    const { API_CONFIG } = await import("@/lib/api-config");

    expect(API_CONFIG.ENDPOINTS.DREAM_TRACKERS.BY_ID("dt-1")).toBe("/dream-trackers/dt-1");
    expect(API_CONFIG.ENDPOINTS.DREAM_TRACKERS.UPLOAD_DOCUMENT("req-1")).toBe(
      "/dream-trackers/requirements/req-1/document",
    );
  });

  it("provides payment and scholarship endpoint functions", async () => {
    process.env.NEXT_PUBLIC_API_BASE_URL = "https://api.example.com";

    const { API_CONFIG } = await import("@/lib/api-config");

    expect(API_CONFIG.ENDPOINTS.PAYMENTS.BY_ID("pay-1")).toBe("/payments/pay-1");
    expect(API_CONFIG.ENDPOINTS.PAYMENTS.PROOF("pay-1")).toBe("/payments/pay-1/proof");
    expect(API_CONFIG.ENDPOINTS.ADMIN_PAYMENTS.STATUS("pay-1")).toBe("/admin/payments/pay-1/status");
    expect(API_CONFIG.ENDPOINTS.SCHOLARSHIPS.BY_ID("sch-1")).toBe("/scholarships/sch-1");
  });
});
