import React from "react";
import { renderToStaticMarkup } from "react-dom/server";

// ─── Hoisted mocks ────────────────────────────────────────────────────────────

const { getScholarshipsMock, useEffectMock, useStateMock, useCallbackMock } =
  vi.hoisted(() => ({
    getScholarshipsMock: vi.fn(),
    useEffectMock: vi.fn(),
    useStateMock: vi.fn(),
    useCallbackMock: vi.fn(),
  }));

vi.mock("react", async () => {
  const actual = await vi.importActual<typeof import("react")>("react");
  return {
    ...actual,
    useEffect: useEffectMock,
    useState: useStateMock,
    useCallback: useCallbackMock,
  };
});

vi.mock(
  "@/features/scholarshiphub/services/scholarship.service",
  () => ({
    getScholarships: (...args: unknown[]) => getScholarshipsMock(...args),
  }),
);

vi.mock("@/modules/ScholarshipHubPageModule/sections/HeroSection", () => ({
  HeroSection: () => <div data-testid="hero-section">hero</div>,
}));

vi.mock(
  "@/modules/ScholarshipHubPageModule/sections/SearchFilterSection",
  () => ({
    SearchFilterSection: ({
      totalResults,
      isLoading,
      sort,
    }: {
      totalResults: number;
      isLoading: boolean;
      sort: string;
      filters: unknown;
      onFilterChange: unknown;
      onSortChange: unknown;
    }) => (
      <div data-testid="search-filter">
        total:{totalResults} loading:{String(isLoading)} sort:{sort}
      </div>
    ),
  }),
);

vi.mock(
  "@/modules/ScholarshipHubPageModule/sections/ScholarshipCard",
  () => ({
    ScholarshipCard: ({
      scholarship,
    }: {
      scholarship: { id: string; nama: string };
    }) => <div data-testid="scholarship-card">{scholarship.nama}</div>,
  }),
);

vi.mock(
  "@/modules/ScholarshipHubPageModule/sections/PaginationControls",
  () => ({
    PaginationControls: ({
      page,
      totalPages,
    }: {
      page: number;
      totalPages: number;
      onPageChange: unknown;
    }) => (
      <div data-testid="pagination">
        page:{page} total:{totalPages}
      </div>
    ),
  }),
);

vi.mock("lucide-react", () => ({
  BookOpen: () => <svg data-testid="book-open" />,
}));

// ─── Helpers ─────────────────────────────────────────────────────────────────

function makeScholarship(overrides: Partial<Record<string, unknown>> = {}) {
  return {
    id: "s1",
    nama: "Beasiswa Test",
    provider: "Provider Test",
    deskripsi: "Deskripsi beasiswa",
    persyaratan: [],
    benefit: [],
    deadline: "2030-12-31",
    link_pendaftaran: "https://example.com",
    is_active: true,
    ...overrides,
  };
}

function setModuleState(
  scholarships: unknown[],
  total: number,
  totalPages: number,
  page: number,
  isLoading: boolean,
  sort = "default",
  filters = { search: "", tipe_pembiayaan: "", negara: "" },
) {
  useStateMock
    .mockImplementationOnce(() => [scholarships, vi.fn()])
    .mockImplementationOnce(() => [total, vi.fn()])
    .mockImplementationOnce(() => [totalPages, vi.fn()])
    .mockImplementationOnce(() => [page, vi.fn()])
    .mockImplementationOnce(() => [isLoading, vi.fn()])
    .mockImplementationOnce(() => [sort, vi.fn()])
    .mockImplementationOnce(() => [filters, vi.fn()]);
}

// ─────────────────────────────────────────────────────────────────────────────
// ScholarshipHubPageModule
// ─────────────────────────────────────────────────────────────────────────────

describe("ScholarshipHubPageModule", () => {
  beforeEach(() => {
    vi.resetModules();
    getScholarshipsMock.mockReset();
    useStateMock.mockReset();
    useEffectMock.mockReset();
    useCallbackMock.mockReset();

    useEffectMock.mockImplementation(() => {});
    useCallbackMock.mockImplementation((fn: () => unknown) => fn);
  });

  it("renders loading skeleton while fetching", async () => {
    setModuleState([], 0, 0, 1, true);

    const { ScholarshipHubPageModule } = await import(
      "@/modules/ScholarshipHubPageModule"
    );
    const html = renderToStaticMarkup(<ScholarshipHubPageModule />);

    expect(html).toContain("animate-pulse");
    expect(html).not.toContain("Tidak ada beasiswa yang cocok dengan pencarianmu");
  });

  it("renders scholarship cards when data is available", async () => {
    setModuleState(
      [
        makeScholarship({ id: "s1", nama: "Chevening" }),
        makeScholarship({ id: "s2", nama: "LPDP" }),
      ],
      2,
      1,
      1,
      false,
    );

    const { ScholarshipHubPageModule } = await import(
      "@/modules/ScholarshipHubPageModule"
    );
    const html = renderToStaticMarkup(<ScholarshipHubPageModule />);

    expect(html).toContain("Chevening");
    expect(html).toContain("LPDP");
    expect(html).not.toContain("animate-pulse");
    expect(html).not.toContain("Tidak ada beasiswa yang cocok dengan pencarianmu");
  });

  it("renders empty state when scholarships list is empty and not loading", async () => {
    setModuleState([], 0, 0, 1, false);

    const { ScholarshipHubPageModule } = await import(
      "@/modules/ScholarshipHubPageModule"
    );
    const html = renderToStaticMarkup(<ScholarshipHubPageModule />);

    expect(html).toContain("Tidak ada beasiswa yang cocok dengan pencarianmu");
    expect(html).toContain("Coba ubah filter atau gunakan kata kunci yang lebih umum.");
    expect(html).not.toContain("animate-pulse");
  });

  it("renders SearchFilterSection with correct total and loading props", async () => {
    setModuleState([], 7, 1, 1, false);

    const { ScholarshipHubPageModule } = await import(
      "@/modules/ScholarshipHubPageModule"
    );
    const html = renderToStaticMarkup(<ScholarshipHubPageModule />);

    expect(html).toContain("total:7");
    expect(html).toContain("loading:false");
  });

  it("passes isLoading=true to SearchFilterSection while fetching", async () => {
    setModuleState([], 0, 0, 1, true);

    const { ScholarshipHubPageModule } = await import(
      "@/modules/ScholarshipHubPageModule"
    );
    const html = renderToStaticMarkup(<ScholarshipHubPageModule />);

    expect(html).toContain("loading:true");
  });

  it("renders pagination when totalPages > 1 and not loading", async () => {
    setModuleState([makeScholarship()], 24, 2, 1, false);

    const { ScholarshipHubPageModule } = await import(
      "@/modules/ScholarshipHubPageModule"
    );
    const html = renderToStaticMarkup(<ScholarshipHubPageModule />);

    expect(html).toContain('data-testid="pagination"');
    expect(html).toContain("page:1");
    expect(html).toContain("total:2");
  });

  it("hides pagination when totalPages is 1", async () => {
    setModuleState([makeScholarship()], 5, 1, 1, false);

    const { ScholarshipHubPageModule } = await import(
      "@/modules/ScholarshipHubPageModule"
    );
    const html = renderToStaticMarkup(<ScholarshipHubPageModule />);

    expect(html).not.toContain('data-testid="pagination"');
  });

  it("hides pagination while loading even when totalPages > 1", async () => {
    setModuleState([], 0, 3, 1, true);

    const { ScholarshipHubPageModule } = await import(
      "@/modules/ScholarshipHubPageModule"
    );
    const html = renderToStaticMarkup(<ScholarshipHubPageModule />);

    expect(html).not.toContain('data-testid="pagination"');
  });

  it("calls getScholarships with page and filters when fetchData executes", async () => {
    useStateMock
      .mockImplementationOnce(() => [[], vi.fn()])
      .mockImplementationOnce(() => [0, vi.fn()])
      .mockImplementationOnce(() => [0, vi.fn()])
      .mockImplementationOnce(() => [1, vi.fn()])
      .mockImplementationOnce(() => [false, vi.fn()])
      .mockImplementationOnce(() => ["default", vi.fn()])
      .mockImplementationOnce(() => [{ search: "lpdp", tipe_pembiayaan: "", negara: "" }, vi.fn()]);

    getScholarshipsMock.mockResolvedValue({
      data: [],
      total: 0,
      page: 1,
      page_size: 12,
      total_pages: 0,
    });

    useCallbackMock.mockImplementation((fn: (...args: unknown[]) => unknown) => fn);
    useEffectMock.mockImplementation((cb: () => void) => cb());

    const { ScholarshipHubPageModule } = await import(
      "@/modules/ScholarshipHubPageModule"
    );
    renderToStaticMarkup(<ScholarshipHubPageModule />);

    await Promise.resolve();

    expect(getScholarshipsMock).toHaveBeenCalledWith(
      expect.objectContaining({ page: 1, search: "lpdp" }),
    );
  });

  it("renders the HeroSection", async () => {
    setModuleState([], 0, 0, 1, false);

    const { ScholarshipHubPageModule } = await import(
      "@/modules/ScholarshipHubPageModule"
    );
    const html = renderToStaticMarkup(<ScholarshipHubPageModule />);

    expect(html).toContain('data-testid="hero-section"');
  });
});
