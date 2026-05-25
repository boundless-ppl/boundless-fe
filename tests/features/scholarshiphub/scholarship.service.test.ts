import { setupMockBrowserEnv } from "../../utils/mock-browser-env";

process.env.NEXT_PUBLIC_API_BASE_URL = "http://test-api.example.com";

const fetchMock = vi.fn();
vi.stubGlobal("fetch", fetchMock);

// Future deadline so getMockScholarships does not filter by expiry
const FUTURE = "2099-12-31";

const MOCK_DATA = [
  {
    id: "s1",
    nama: "LPDP Reguler",
    provider: "LPDP",
    deskripsi: "Beasiswa pemerintah",
    persyaratan: [],
    benefit: [],
    deadline: FUTURE,
    link_pendaftaran: "https://lpdp.go.id",
    tipe_pembiayaan: "Penuh",
    negara: "Indonesia",
    is_active: true,
    universitas: [{ university_id: "u1", nama: "UI", kota: "Depok", negara: "Indonesia" }],
  },
  {
    id: "s2",
    nama: "Chevening",
    provider: "UK Government",
    deskripsi: "UK scholarship",
    persyaratan: [],
    benefit: [],
    deadline: FUTURE,
    link_pendaftaran: "https://chevening.org",
    tipe_pembiayaan: "Penuh",
    negara: "United Kingdom",
    is_active: true,
    universitas: [],
  },
  {
    id: "s3",
    nama: "Parsial Test",
    provider: "Test Provider",
    deskripsi: "Parsial scholarship",
    persyaratan: [],
    benefit: [],
    deadline: FUTURE,
    link_pendaftaran: "",
    tipe_pembiayaan: "Parsial",
    negara: "Germany",
    is_active: true,
    universitas: [],
  },
  {
    id: "s4",
    nama: "Inactive Scholarship",
    provider: "Old Provider",
    deskripsi: "Not active",
    persyaratan: [],
    benefit: [],
    deadline: FUTURE,
    link_pendaftaran: "",
    tipe_pembiayaan: "Penuh",
    negara: "Indonesia",
    is_active: false,
    universitas: [],
  },
  {
    id: "s5",
    nama: "Expired Scholarship",
    provider: "Old Provider",
    deskripsi: "Already expired",
    persyaratan: [],
    benefit: [],
    deadline: "2000-01-01",
    link_pendaftaran: "",
    tipe_pembiayaan: "Penuh",
    negara: "Indonesia",
    is_active: true,
    universitas: [],
  },
];

vi.mock("@/features/scholarshiphub/services/scholarship.mock", () => ({
  MOCK_SCHOLARSHIPS: MOCK_DATA,
}));

const BASE = process.env.NEXT_PUBLIC_API_BASE_URL;

function jsonResponse(body: unknown, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: { get: () => "application/json" },
    json: vi.fn().mockResolvedValue(body),
  };
}

function networkError() {
  return Promise.reject(new Error("Network error"));
}

// ─────────────────────────────────────────────────────────────────────────────

describe("scholarship.service", () => {
  beforeEach(() => {
    setupMockBrowserEnv();
    vi.resetModules();
    fetchMock.mockReset();
  });

  // ── getScholarships ────────────────────────────────────────────────────────

  describe("getScholarships", () => {
    it("calls the API with correct query params and returns data on success", async () => {
      const apiData = { data: MOCK_DATA.slice(0, 2), total: 2, page: 1, page_size: 12, total_pages: 1 };
      fetchMock.mockResolvedValue(jsonResponse(apiData));

      const { getScholarships } = await import(
        "@/features/scholarshiphub/services/scholarship.service"
      );
      const result = await getScholarships({ page: 1, page_size: 12 });

      expect(fetchMock).toHaveBeenCalledWith(
        expect.stringContaining(`${BASE}/scholarships`),
        expect.any(Object),
      );
      expect(result).toEqual(apiData);
    });

    it("includes search, tipe_pembiayaan and negara in query string", async () => {
      fetchMock.mockResolvedValue(jsonResponse({ data: [], total: 0, page: 1, page_size: 12, total_pages: 0 }));

      const { getScholarships } = await import(
        "@/features/scholarshiphub/services/scholarship.service"
      );
      await getScholarships({ search: "lpdp", tipe_pembiayaan: "Penuh", negara: "Indonesia" });

      const url: string = fetchMock.mock.calls[0][0];
      expect(url).toContain("search=lpdp");
      expect(url).toContain("tipe_pembiayaan=Penuh");
      expect(url).toContain("negara=Indonesia");
    });

    it("falls back to mock data when fetch throws", async () => {
      fetchMock.mockReturnValue(networkError());

      const { getScholarships } = await import(
        "@/features/scholarshiphub/services/scholarship.service"
      );
      const result = await getScholarships({ page: 1, page_size: 12 });

      // s1, s2, s3 are active with future deadline; s4 inactive, s5 expired
      expect(result.data).toHaveLength(3);
      expect(result.total).toBe(3);
    });

    it("falls back to mock data when API returns non-ok response", async () => {
      fetchMock.mockResolvedValue({
        ok: false,
        status: 500,
        headers: { get: () => null },
        json: vi.fn().mockResolvedValue({}),
      });

      const { getScholarships } = await import(
        "@/features/scholarshiphub/services/scholarship.service"
      );
      const result = await getScholarships();

      expect(result.data).toHaveLength(3);
    });

    it("omits Authorization header when document is undefined (line 23 SSR branch)", async () => {
      fetchMock.mockResolvedValue(jsonResponse({ data: [], total: 0, page: 1, page_size: 12, total_pages: 0 }));
      vi.stubGlobal("document", undefined);

      try {
        const { getScholarships } = await import(
          "@/features/scholarshiphub/services/scholarship.service"
        );
        await getScholarships();

        const headers = fetchMock.mock.calls[0][1].headers as Record<string, string>;
        expect(headers["Authorization"]).toBeUndefined();
        expect(headers["Content-Type"]).toBe("application/json");
      } finally {
        setupMockBrowserEnv();
      }
    });

    it("includes Authorization header when access_token cookie is present (lines 25 and 28 true branches)", async () => {
      document.cookie = "access_token=test-bearer-token";
      fetchMock.mockResolvedValue(jsonResponse({ data: [], total: 0, page: 1, page_size: 12, total_pages: 0 }));

      const { getScholarships } = await import(
        "@/features/scholarshiphub/services/scholarship.service"
      );
      await getScholarships();

      const headers = fetchMock.mock.calls[0][1].headers as Record<string, string>;
      expect(headers["Authorization"]).toBe("Bearer test-bearer-token");
    });
  });

  // ── getMockScholarships (via fallback) ─────────────────────────────────────

  describe("getMockScholarships filtering", () => {
    beforeEach(() => {
      fetchMock.mockReturnValue(networkError());
    });

    it("excludes inactive scholarships", async () => {
      const { getScholarships } = await import(
        "@/features/scholarshiphub/services/scholarship.service"
      );
      const result = await getScholarships();

      expect(result.data.every((s) => s.is_active)).toBe(true);
    });

    it("excludes scholarships with expired deadlines", async () => {
      const { getScholarships } = await import(
        "@/features/scholarshiphub/services/scholarship.service"
      );
      const result = await getScholarships();

      expect(result.data.find((s) => s.id === "s5")).toBeUndefined();
    });

    it("filters by search matching nama", async () => {
      const { getScholarships } = await import(
        "@/features/scholarshiphub/services/scholarship.service"
      );
      const result = await getScholarships({ search: "lpdp" });

      expect(result.data).toHaveLength(1);
      expect(result.data[0].id).toBe("s1");
    });

    it("filters by search matching provider", async () => {
      const { getScholarships } = await import(
        "@/features/scholarshiphub/services/scholarship.service"
      );
      const result = await getScholarships({ search: "UK Government" });

      expect(result.data).toHaveLength(1);
      expect(result.data[0].id).toBe("s2");
    });

    it("filters by search case-insensitively", async () => {
      const { getScholarships } = await import(
        "@/features/scholarshiphub/services/scholarship.service"
      );
      const result = await getScholarships({ search: "CHEVENING" });

      expect(result.data).toHaveLength(1);
      expect(result.data[0].id).toBe("s2");
    });

    it("returns empty when search matches nothing", async () => {
      const { getScholarships } = await import(
        "@/features/scholarshiphub/services/scholarship.service"
      );
      const result = await getScholarships({ search: "xyznotfound" });

      expect(result.data).toHaveLength(0);
      expect(result.total).toBe(0);
    });

    it("filters by tipe_pembiayaan", async () => {
      const { getScholarships } = await import(
        "@/features/scholarshiphub/services/scholarship.service"
      );
      const result = await getScholarships({ tipe_pembiayaan: "Parsial" });

      expect(result.data).toHaveLength(1);
      expect(result.data[0].id).toBe("s3");
    });

    it("filters by negara", async () => {
      const { getScholarships } = await import(
        "@/features/scholarshiphub/services/scholarship.service"
      );
      const result = await getScholarships({ negara: "United Kingdom" });

      expect(result.data).toHaveLength(1);
      expect(result.data[0].id).toBe("s2");
    });

    it("paginates results correctly", async () => {
      const { getScholarships } = await import(
        "@/features/scholarshiphub/services/scholarship.service"
      );
      const page1 = await getScholarships({ page: 1, page_size: 2 });
      const page2 = await getScholarships({ page: 2, page_size: 2 });

      expect(page1.data).toHaveLength(2);
      expect(page1.total_pages).toBe(2);
      expect(page2.data).toHaveLength(1);
      expect(page1.data[0].id).not.toBe(page2.data[0].id);
    });

    it("returns correct total_pages when results divide evenly", async () => {
      const { getScholarships } = await import(
        "@/features/scholarshiphub/services/scholarship.service"
      );
      const result = await getScholarships({ page_size: 3 });

      expect(result.total).toBe(3);
      expect(result.total_pages).toBe(1);
    });
  });

  // ── getScholarshipById ─────────────────────────────────────────────────────

  describe("getScholarshipById", () => {
    it("calls GET /scholarships/:id and returns data on success", async () => {
      fetchMock.mockResolvedValue(jsonResponse(MOCK_DATA[0]));

      const { getScholarshipById } = await import(
        "@/features/scholarshiphub/services/scholarship.service"
      );
      const result = await getScholarshipById("s1");

      expect(fetchMock).toHaveBeenCalledWith(
        `${BASE}/scholarships/s1`,
        expect.any(Object),
      );
      expect(result.id).toBe("s1");
    });

    it("falls back to mock data when fetch throws", async () => {
      fetchMock.mockReturnValue(networkError());

      const { getScholarshipById } = await import(
        "@/features/scholarshiphub/services/scholarship.service"
      );
      const result = await getScholarshipById("s2");

      expect(result.id).toBe("s2");
    });

    it("throws ApiError when fetch throws and id is not in mock", async () => {
      fetchMock.mockReturnValue(networkError());

      const { getScholarshipById } = await import(
        "@/features/scholarshiphub/services/scholarship.service"
      );

      await expect(getScholarshipById("nonexistent")).rejects.toMatchObject({
        statusCode: 404,
      });
    });
  });
});
