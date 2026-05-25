import { setupMockBrowserEnv } from "../../utils/mock-browser-env";

process.env.NEXT_PUBLIC_API_BASE_URL = "http://test-api.example.com";

const fetchMock = vi.fn();
vi.stubGlobal("fetch", fetchMock);

const getAuthTokenMock = vi.fn();
vi.mock("@/features/auth/services/auth.service", () => ({
  getAuthToken: () => getAuthTokenMock(),
}));

// Helpers

function okResponse(body: unknown, status = 200) {
  return {
    ok: true,
    status,
    json: vi.fn().mockResolvedValue(body),
  };
}

function errorResponse(status: number, body?: unknown, statusText = "Error") {
  return {
    ok: false,
    status,
    statusText,
    json: body !== undefined
      ? vi.fn().mockResolvedValue(body)
      : vi.fn().mockRejectedValue(new SyntaxError("not json")),
  };
}

const BASE = process.env.NEXT_PUBLIC_API_BASE_URL!;

// ─────────────────────────────────────────────────────────────────────────────

describe("dreamtracker.service", () => {
  beforeEach(() => {
    setupMockBrowserEnv();
    vi.resetModules();
    fetchMock.mockReset();
    getAuthTokenMock.mockReset();

  });

  // ── ApiError ───────────────────────────────────────────────────────────────

  describe("ApiError", () => {
    it("sets name, message, statusCode and optional response", async () => {
      const { ApiError } = await import(
        "@/features/dreamtracker/services/dreamtracker.service"
      );
      const errData = { error: "Not found" };
      const err = new ApiError("Not found", 404, errData);

      expect(err).toBeInstanceOf(Error);
      expect(err.name).toBe("ApiError");
      expect(err.message).toBe("Not found");
      expect(err.statusCode).toBe(404);
      expect(err.response).toBe(errData);
    });

    it("works without optional response argument", async () => {
      const { ApiError } = await import(
        "@/features/dreamtracker/services/dreamtracker.service"
      );
      const err = new ApiError("Unauthorized", 401);

      expect(err.statusCode).toBe(401);
      expect(err.response).toBeUndefined();
    });
  });

  // ── buildAuthHeaders (via getDreamTrackerSummary) ─────────────────────────

  describe("buildAuthHeaders", () => {
    it("includes Authorization header when token is present", async () => {
      getAuthTokenMock.mockReturnValue({ accessToken: "tok-abc", refreshToken: "ref" });
      fetchMock.mockResolvedValue(okResponse({ total: 0 }));

      const { getDreamTrackerSummary } = await import(
        "@/features/dreamtracker/services/dreamtracker.service"
      );
      await getDreamTrackerSummary();

      expect(fetchMock).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          headers: expect.objectContaining({ Authorization: "Bearer tok-abc" }),
        }),
      );
    });

    it("omits Authorization header when no token", async () => {
      getAuthTokenMock.mockReturnValue(null);
      fetchMock.mockResolvedValue(okResponse({ total: 0 }));

      const { getDreamTrackerSummary } = await import(
        "@/features/dreamtracker/services/dreamtracker.service"
      );
      await getDreamTrackerSummary();

      const headers = fetchMock.mock.calls[0][1].headers as Record<string, string>;
      expect(headers.Authorization).toBeUndefined();
      expect(headers["Content-Type"]).toBe("application/json");
    });
  });

  // ── buildAuthHeadersMultipart (via uploadRequirementDocument) ─────────────

  describe("buildAuthHeadersMultipart", () => {
    it("includes Authorization header when token is present", async () => {
      getAuthTokenMock.mockReturnValue({ accessToken: "tok-mp", refreshToken: "ref" });
      fetchMock.mockResolvedValue(okResponse({ status: "ok" }));

      const { uploadRequirementDocument } = await import(
        "@/features/dreamtracker/services/dreamtracker.service"
      );
      const file = new File(["content"], "doc.pdf", { type: "application/pdf" });
      await uploadRequirementDocument("req-1", file, "transcript");

      const headers = fetchMock.mock.calls[0][1].headers as Record<string, string>;
      expect(headers.Authorization).toBe("Bearer tok-mp");
      expect(headers["Content-Type"]).toBeUndefined();
    });

    it("returns empty headers when no token", async () => {
      getAuthTokenMock.mockReturnValue(null);
      fetchMock.mockResolvedValue(okResponse({ status: "ok" }));

      const { uploadRequirementDocument } = await import(
        "@/features/dreamtracker/services/dreamtracker.service"
      );
      const file = new File(["content"], "doc.pdf", { type: "application/pdf" });
      await uploadRequirementDocument("req-1", file, "transcript");

      const headers = fetchMock.mock.calls[0][1].headers as Record<string, string>;
      expect(headers.Authorization).toBeUndefined();
    });
  });

  // ── handleResponse ─────────────────────────────────────────────────────────

  describe("handleResponse (via getDreamTrackerSummary)", () => {
    it("returns parsed JSON on a 200 response", async () => {
      getAuthTokenMock.mockReturnValue(null);
      const data = { total: 3, active: 2, completed: 1 };
      fetchMock.mockResolvedValue(okResponse(data));

      const { getDreamTrackerSummary } = await import(
        "@/features/dreamtracker/services/dreamtracker.service"
      );
      const result = await getDreamTrackerSummary();

      expect(result).toEqual(data);
    });

    it("returns empty object on a 204 response", async () => {
      getAuthTokenMock.mockReturnValue(null);
      fetchMock.mockResolvedValue(okResponse(null, 204));

      const { getDreamTrackerSummary } = await import(
        "@/features/dreamtracker/services/dreamtracker.service"
      );
      const result = await getDreamTrackerSummary();

      expect(result).toEqual({});
    });

    it("throws ApiError with server error message when response body has error field", async () => {
      getAuthTokenMock.mockReturnValue(null);
      fetchMock.mockResolvedValue(
        errorResponse(400, { error: "validation failed" }),
      );

      const { getDreamTrackerSummary, ApiError } = await import(
        "@/features/dreamtracker/services/dreamtracker.service"
      );

      await expect(getDreamTrackerSummary()).rejects.toBeInstanceOf(ApiError);
      await expect(getDreamTrackerSummary()).rejects.toMatchObject({
        message: "validation failed",
        statusCode: 400,
      });
    });

    it("throws ApiError with HTTP status text when response body is not parseable", async () => {
      getAuthTokenMock.mockReturnValue(null);
      fetchMock.mockResolvedValue(errorResponse(500, undefined, "Internal Server Error"));

      const { getDreamTrackerSummary, ApiError } = await import(
        "@/features/dreamtracker/services/dreamtracker.service"
      );

      await expect(getDreamTrackerSummary()).rejects.toBeInstanceOf(ApiError);
      await expect(getDreamTrackerSummary()).rejects.toMatchObject({
        message: "HTTP 500: Internal Server Error",
        statusCode: 500,
      });
    });
  });

  // ── getDreamTrackerSummary ─────────────────────────────────────────────────

  describe("getDreamTrackerSummary", () => {
    it("calls GET /dream-trackers/summary", async () => {
      getAuthTokenMock.mockReturnValue(null);
      fetchMock.mockResolvedValue(okResponse({}));

      const { getDreamTrackerSummary } = await import(
        "@/features/dreamtracker/services/dreamtracker.service"
      );
      await getDreamTrackerSummary();

      expect(fetchMock).toHaveBeenCalledWith(
        `${BASE}/dream-trackers/summary`,
        expect.objectContaining({ method: "GET" }),
      );
    });
  });

  // ── getDreamTrackersGrouped ────────────────────────────────────────────────

  describe("getDreamTrackersGrouped", () => {
    it("calls GET /dream-trackers/grouped with no query string when params are omitted", async () => {
      getAuthTokenMock.mockReturnValue(null);
      fetchMock.mockResolvedValue(okResponse({}));

      const { getDreamTrackersGrouped } = await import(
        "@/features/dreamtracker/services/dreamtracker.service"
      );
      await getDreamTrackersGrouped();

      expect(fetchMock).toHaveBeenCalledWith(
        `${BASE}/dream-trackers/grouped`,
        expect.objectContaining({ method: "GET" }),
      );
    });

    it("appends include_default_detail=true when flag is set", async () => {
      getAuthTokenMock.mockReturnValue(null);
      fetchMock.mockResolvedValue(okResponse({}));

      const { getDreamTrackersGrouped } = await import(
        "@/features/dreamtracker/services/dreamtracker.service"
      );
      await getDreamTrackersGrouped({ include_default_detail: true });

      expect(fetchMock).toHaveBeenCalledWith(
        `${BASE}/dream-trackers/grouped?include_default_detail=true`,
        expect.any(Object),
      );
    });

    it("appends selected_dream_tracker_id when provided", async () => {
      getAuthTokenMock.mockReturnValue(null);
      fetchMock.mockResolvedValue(okResponse({}));

      const { getDreamTrackersGrouped } = await import(
        "@/features/dreamtracker/services/dreamtracker.service"
      );
      await getDreamTrackersGrouped({ selected_dream_tracker_id: "dt-99" });

      expect(fetchMock).toHaveBeenCalledWith(
        `${BASE}/dream-trackers/grouped?selected_dream_tracker_id=dt-99`,
        expect.any(Object),
      );
    });

    it("appends both query params when both are set", async () => {
      getAuthTokenMock.mockReturnValue(null);
      fetchMock.mockResolvedValue(okResponse({}));

      const { getDreamTrackersGrouped } = await import(
        "@/features/dreamtracker/services/dreamtracker.service"
      );
      await getDreamTrackersGrouped({
        include_default_detail: true,
        selected_dream_tracker_id: "dt-99",
      });

      const url: string = fetchMock.mock.calls[0][0];
      expect(url).toContain("include_default_detail=true");
      expect(url).toContain("selected_dream_tracker_id=dt-99");
    });

    it("does not append include_default_detail when flag is false", async () => {
      getAuthTokenMock.mockReturnValue(null);
      fetchMock.mockResolvedValue(okResponse({}));

      const { getDreamTrackersGrouped } = await import(
        "@/features/dreamtracker/services/dreamtracker.service"
      );
      await getDreamTrackersGrouped({ include_default_detail: false });

      const url: string = fetchMock.mock.calls[0][0];
      expect(url).not.toContain("include_default_detail");
    });
  });

  // ── getDreamTrackerById ────────────────────────────────────────────────────

  describe("getDreamTrackerById", () => {
    it("calls GET /dream-trackers/:id with the given id", async () => {
      getAuthTokenMock.mockReturnValue(null);
      fetchMock.mockResolvedValue(okResponse({ id: "dt-42" }));

      const { getDreamTrackerById } = await import(
        "@/features/dreamtracker/services/dreamtracker.service"
      );
      const result = await getDreamTrackerById("dt-42");

      expect(fetchMock).toHaveBeenCalledWith(
        `${BASE}/dream-trackers/dt-42`,
        expect.objectContaining({ method: "GET" }),
      );
      expect(result).toEqual({ id: "dt-42" });
    });
  });

  // ── createDreamTracker ─────────────────────────────────────────────────────

  describe("createDreamTracker", () => {
    it("calls POST /dream-trackers with JSON body", async () => {
      getAuthTokenMock.mockReturnValue({ accessToken: "tok", refreshToken: "ref" });
      const created = { id: "dt-new" };
      fetchMock.mockResolvedValue(okResponse(created));

      const { createDreamTracker } = await import(
        "@/features/dreamtracker/services/dreamtracker.service"
      );
      const payload = {
        program_id: "prog-1",
        admission_id: "adm-1",
        title: "MSc CS – NUS",
        source_type: "recommendation",
      };
      const result = await createDreamTracker(payload);

      expect(fetchMock).toHaveBeenCalledWith(
        `${BASE}/dream-trackers`,
        expect.objectContaining({
          method: "POST",
          body: JSON.stringify(payload),
          headers: expect.objectContaining({ "Content-Type": "application/json" }),
        }),
      );
      expect(result).toEqual(created);
    });
  });

  // ── uploadRequirementDocument ──────────────────────────────────────────────

  describe("uploadRequirementDocument", () => {
    it("calls POST /dream-trackers/requirements/:id/document with FormData", async () => {
      getAuthTokenMock.mockReturnValue(null);
      fetchMock.mockResolvedValue(okResponse({ status: "uploaded" }));

      const { uploadRequirementDocument } = await import(
        "@/features/dreamtracker/services/dreamtracker.service"
      );
      const file = new File(["pdf-content"], "cv.pdf", { type: "application/pdf" });
      await uploadRequirementDocument("req-55", file, "cv");

      expect(fetchMock).toHaveBeenCalledWith(
        `${BASE}/dream-trackers/requirements/req-55/document`,
        expect.objectContaining({ method: "POST" }),
      );

      const body: FormData = fetchMock.mock.calls[0][1].body;
      expect(body).toBeInstanceOf(FormData);
      expect(body.get("document_type")).toBe("cv");
      expect(body.get("reuse_if_exists")).toBe("true");
      expect(body.get("file")).toBe(file);
    });

    it("passes reuse_if_exists=false when explicitly set", async () => {
      getAuthTokenMock.mockReturnValue(null);
      fetchMock.mockResolvedValue(okResponse({ status: "uploaded" }));

      const { uploadRequirementDocument } = await import(
        "@/features/dreamtracker/services/dreamtracker.service"
      );
      const file = new File(["x"], "t.pdf");
      await uploadRequirementDocument("req-1", file, "transcript", false);

      const body: FormData = fetchMock.mock.calls[0][1].body;
      expect(body.get("reuse_if_exists")).toBe("false");
    });
  });
});
