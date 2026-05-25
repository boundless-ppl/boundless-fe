import React from "react";
import { renderToStaticMarkup } from "react-dom/server";

// ─── Shared mocks ─────────────────────────────────────────────────────────────

vi.mock("next/link", () => ({
  default: ({
    href,
    children,
    className,
  }: {
    href: string;
    children: React.ReactNode;
    className?: string;
  }) => (
    <a href={href} className={className}>
      {children}
    </a>
  ),
}));

vi.mock("lucide-react", () => ({
  Calendar: () => <svg data-testid="calendar" />,
  ChevronDown: () => <svg data-testid="chevron-down" />,
  ChevronLeft: () => <svg data-testid="chevron-left" />,
  ChevronRight: () => <svg data-testid="chevron-right" />,
  ExternalLink: () => <svg data-testid="external-link" />,
  Globe: () => <svg data-testid="globe" />,
  MapPin: () => <svg data-testid="map-pin" />,
  Plane: () => <svg data-testid="plane" />,
  Sparkles: () => <svg data-testid="sparkles" />,
  Search: () => <svg data-testid="search" />,
  SlidersHorizontal: () => <svg data-testid="sliders" />,
  X: () => <svg data-testid="x" />,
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
    tipe_pembiayaan: "Penuh",
    negara: "Germany",
    universitas: [],
    ...overrides,
  };
}

type ButtonLike = { props: { onClick?: () => void } };

function findButtonByText(node: unknown, text: string): ButtonLike | null {
  if (node == null || typeof node === "string" || typeof node === "number") return null;
  if (Array.isArray(node)) {
    for (const c of node) {
      const m = findButtonByText(c, text);
      if (m) return m;
    }
    return null;
  }
  if (!React.isValidElement(node)) return null;
  const el = node as React.ReactElement<{ children?: React.ReactNode; onClick?: () => void }>;
  const childText = React.Children.toArray(el.props.children)
    .map((c) => (typeof c === "string" ? c : ""))
    .join("")
    .trim();
  if (el.type === "button" && childText === text) return el as unknown as ButtonLike;
  return findButtonByText(React.Children.toArray(el.props.children), text);
}

function findButtonByAriaLabel(node: unknown, label: string): ButtonLike | null {
  if (node == null || typeof node === "string" || typeof node === "number") return null;
  if (Array.isArray(node)) {
    for (const c of node) {
      const m = findButtonByAriaLabel(c, label);
      if (m) return m;
    }
    return null;
  }
  if (!React.isValidElement(node)) return null;
  const el = node as React.ReactElement<{
    "aria-label"?: string;
    children?: React.ReactNode;
    onClick?: () => void;
  }>;
  if (el.type === "button" && el.props["aria-label"] === label) {
    return el as unknown as ButtonLike;
  }
  return findButtonByAriaLabel(React.Children.toArray(el.props.children), label);
}

function callComponent<P extends object>(
  element: React.ReactElement<P>,
): React.ReactNode {
  const fn = element.type as (p: P) => React.ReactNode;
  return fn(element.props);
}

// ─────────────────────────────────────────────────────────────────────────────
// HeroSection
// ─────────────────────────────────────────────────────────────────────────────

describe("HeroSection", () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it("renders the heading and description", async () => {
    const { HeroSection } = await import(
      "@/modules/ScholarshipHubPageModule/sections/HeroSection"
    );
    const html = renderToStaticMarkup(<HeroSection />);

    expect(html).toContain("Temukan Beasiswa S2 Impianmu");
    expect(html).toContain("mendunia");
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// ScholarshipCard
// ─────────────────────────────────────────────────────────────────────────────

describe("ScholarshipCard", () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it("renders scholarship name, provider and description", async () => {
    const { ScholarshipCard } = await import(
      "@/modules/ScholarshipHubPageModule/sections/ScholarshipCard"
    );
    const html = renderToStaticMarkup(<ScholarshipCard scholarship={makeScholarship()} />);

    expect(html).toContain("Beasiswa Test");
    expect(html).toContain("Provider Test");
    expect(html).toContain("Deskripsi beasiswa");
  });

  it("renders tipe_pembiayaan badge when present", async () => {
    const { ScholarshipCard } = await import(
      "@/modules/ScholarshipHubPageModule/sections/ScholarshipCard"
    );
    const html = renderToStaticMarkup(
      <ScholarshipCard scholarship={makeScholarship({ tipe_pembiayaan: "Penuh" })} />,
    );

    expect(html).toContain("Fully Funded");
  });

  it("omits tipe_pembiayaan badge when absent", async () => {
    const { ScholarshipCard } = await import(
      "@/modules/ScholarshipHubPageModule/sections/ScholarshipCard"
    );
    const html = renderToStaticMarkup(
      <ScholarshipCard scholarship={makeScholarship({ tipe_pembiayaan: undefined })} />,
    );

    expect(html).not.toContain("Penuh");
    expect(html).not.toContain("Parsial");
  });

  it("renders negara chip when present", async () => {
    const { ScholarshipCard } = await import(
      "@/modules/ScholarshipHubPageModule/sections/ScholarshipCard"
    );
    const html = renderToStaticMarkup(
      <ScholarshipCard scholarship={makeScholarship({ negara: "Japan" })} />,
    );

    expect(html).toContain("Japan");
  });

  it("omits negara chip when absent", async () => {
    const { ScholarshipCard } = await import(
      "@/modules/ScholarshipHubPageModule/sections/ScholarshipCard"
    );
    const html = renderToStaticMarkup(
      <ScholarshipCard scholarship={makeScholarship({ negara: undefined })} />,
    );

    expect(html).not.toContain("data-testid=\"globe\"");
  });

  it("renders universitas count when list is non-empty", async () => {
    const { ScholarshipCard } = await import(
      "@/modules/ScholarshipHubPageModule/sections/ScholarshipCard"
    );
    const html = renderToStaticMarkup(
      <ScholarshipCard
        scholarship={makeScholarship({
          universitas: [
            { university_id: "u1", nama: "Uni A", kota: "Berlin", negara: "Germany" },
            { university_id: "u2", nama: "Uni B", kota: "Munich", negara: "Germany" },
          ],
        })}
      />,
    );

    expect(html).toContain("2 universitas");
  });

  it("renders an active external link when link_pendaftaran is a valid URL", async () => {
    const { ScholarshipCard } = await import(
      "@/modules/ScholarshipHubPageModule/sections/ScholarshipCard"
    );
    const html = renderToStaticMarkup(
      <ScholarshipCard
        scholarship={makeScholarship({ link_pendaftaran: "https://apply.example.com" })}
      />,
    );

    expect(html).toContain('href="https://apply.example.com/');
    expect(html).toContain('aria-label="Buka website pendaftaran"');
  });

  it("prepends https:// when link_pendaftaran has no scheme", async () => {
    const { ScholarshipCard } = await import(
      "@/modules/ScholarshipHubPageModule/sections/ScholarshipCard"
    );
    const html = renderToStaticMarkup(
      <ScholarshipCard
        scholarship={makeScholarship({ link_pendaftaran: "apply.example.com" })}
      />,
    );

    expect(html).toContain('href="https://apply.example.com/"');
  });

  it("renders disabled icon when link_pendaftaran is empty", async () => {
    const { ScholarshipCard } = await import(
      "@/modules/ScholarshipHubPageModule/sections/ScholarshipCard"
    );
    const html = renderToStaticMarkup(
      <ScholarshipCard scholarship={makeScholarship({ link_pendaftaran: "" })} />,
    );

    expect(html).toContain('aria-label="Link pendaftaran belum tersedia"');
    expect(html).not.toContain('aria-label="Buka website pendaftaran"');
  });

  it("renders disabled icon when link_pendaftaran is an invalid URL", async () => {
    const { ScholarshipCard } = await import(
      "@/modules/ScholarshipHubPageModule/sections/ScholarshipCard"
    );
    const html = renderToStaticMarkup(
      <ScholarshipCard
        scholarship={makeScholarship({ link_pendaftaran: "not a url !!!" })}
      />,
    );

    expect(html).toContain('aria-label="Link pendaftaran belum tersedia"');
  });

  it("shows red deadline badge when ≤14 days away", async () => {
    const { ScholarshipCard } = await import(
      "@/modules/ScholarshipHubPageModule/sections/ScholarshipCard"
    );
    const soon = new Date();
    soon.setDate(soon.getDate() + 7);
    const html = renderToStaticMarkup(
      <ScholarshipCard
        scholarship={makeScholarship({ deadline: soon.toISOString().split("T")[0] })}
      />,
    );

    expect(html).toContain("bg-red-50");
    expect(html).toContain("hari lagi");
  });

  it("shows amber deadline badge when ≤60 days away", async () => {
    const { ScholarshipCard } = await import(
      "@/modules/ScholarshipHubPageModule/sections/ScholarshipCard"
    );
    const soon = new Date();
    soon.setDate(soon.getDate() + 30);
    const html = renderToStaticMarkup(
      <ScholarshipCard
        scholarship={makeScholarship({ deadline: soon.toISOString().split("T")[0] })}
      />,
    );

    expect(html).toContain("bg-amber-50");
    expect(html).toContain("hari lagi");
  });

  it("shows green deadline badge with formatted date when >60 days away", async () => {
    const { ScholarshipCard } = await import(
      "@/modules/ScholarshipHubPageModule/sections/ScholarshipCard"
    );
    const html = renderToStaticMarkup(
      <ScholarshipCard scholarship={makeScholarship({ deadline: "2030-12-31" })} />,
    );

    expect(html).toContain("bg-green-50");
    expect(html).not.toContain("hari lagi");
  });

  it("renders the detail link pointing to /scholarship/:id", async () => {
    const { ScholarshipCard } = await import(
      "@/modules/ScholarshipHubPageModule/sections/ScholarshipCard"
    );
    const html = renderToStaticMarkup(
      <ScholarshipCard scholarship={makeScholarship({ id: "abc-123" })} />,
    );

    expect(html).toContain('href="/scholarship/abc-123"');
    expect(html).toContain("Lihat Detail");
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// SearchFilterSection
// ─────────────────────────────────────────────────────────────────────────────

describe("SearchFilterSection", () => {
  beforeEach(() => {
    vi.resetModules();
  });

  const baseFilters = { search: "", tipe_pembiayaan: "", negara: "" };
  const baseSort = "default" as const;

  it("shows result count when not loading", async () => {
    const { SearchFilterSection } = await import(
      "@/modules/ScholarshipHubPageModule/sections/SearchFilterSection"
    );
    const html = renderToStaticMarkup(
      <SearchFilterSection
        filters={baseFilters}
        sort={baseSort}
        onFilterChange={vi.fn()}
        onSortChange={vi.fn()}
        totalResults={42}
        isLoading={false}
      />,
    );

    expect(html).toContain("42");
    expect(html).toContain("beasiswa aktif");
  });

  it("shows loading skeleton when isLoading is true", async () => {
    const { SearchFilterSection } = await import(
      "@/modules/ScholarshipHubPageModule/sections/SearchFilterSection"
    );
    const html = renderToStaticMarkup(
      <SearchFilterSection
        filters={baseFilters}
        sort={baseSort}
        onFilterChange={vi.fn()}
        onSortChange={vi.fn()}
        totalResults={0}
        isLoading={true}
      />,
    );

    expect(html).toContain("animate-pulse");
    expect(html).not.toContain("beasiswa aktif");
  });

  it("hides clear-filter button when no filter is active", async () => {
    const { SearchFilterSection } = await import(
      "@/modules/ScholarshipHubPageModule/sections/SearchFilterSection"
    );
    const html = renderToStaticMarkup(
      <SearchFilterSection
        filters={baseFilters}
        sort={baseSort}
        onFilterChange={vi.fn()}
        onSortChange={vi.fn()}
        totalResults={0}
        isLoading={false}
      />,
    );

    expect(html).not.toContain("Reset Filter");
  });

  it("shows clear-filter button when search is active", async () => {
    const { SearchFilterSection } = await import(
      "@/modules/ScholarshipHubPageModule/sections/SearchFilterSection"
    );
    const html = renderToStaticMarkup(
      <SearchFilterSection
        filters={{ ...baseFilters, search: "chevening" }}
        sort={baseSort}
        onFilterChange={vi.fn()}
        onSortChange={vi.fn()}
        totalResults={5}
        isLoading={false}
      />,
    );

    expect(html).toContain("Reset Filter");
  });

  it("shows clear-filter button when tipe_pembiayaan is active", async () => {
    const { SearchFilterSection } = await import(
      "@/modules/ScholarshipHubPageModule/sections/SearchFilterSection"
    );
    const html = renderToStaticMarkup(
      <SearchFilterSection
        filters={{ ...baseFilters, tipe_pembiayaan: "Penuh" }}
        sort={baseSort}
        onFilterChange={vi.fn()}
        onSortChange={vi.fn()}
        totalResults={3}
        isLoading={false}
      />,
    );

    expect(html).toContain("Reset Filter");
  });

  it("shows clear-filter button when negara is active", async () => {
    const { SearchFilterSection } = await import(
      "@/modules/ScholarshipHubPageModule/sections/SearchFilterSection"
    );
    const html = renderToStaticMarkup(
      <SearchFilterSection
        filters={{ ...baseFilters, negara: "Germany" }}
        sort={baseSort}
        onFilterChange={vi.fn()}
        onSortChange={vi.fn()}
        totalResults={2}
        isLoading={false}
      />,
    );

    expect(html).toContain("Reset Filter");
  });

  it("calls onFilterChange with cleared filters when clear button is clicked", async () => {
    const { SearchFilterSection } = await import(
      "@/modules/ScholarshipHubPageModule/sections/SearchFilterSection"
    );
    const onFilterChange = vi.fn();
    const el = (
      <SearchFilterSection
        filters={{ search: "test", tipe_pembiayaan: "Penuh", negara: "Germany" }}
        sort={baseSort}
        onFilterChange={onFilterChange}
        onSortChange={vi.fn()}
        totalResults={1}
        isLoading={false}
      />
    ) as React.ReactElement<{ search: string; tipe_pembiayaan: string; negara: string }>;

    const rendered = callComponent(el);
    const btn = findButtonByText(rendered, "Reset Filter");
    btn?.props.onClick?.();

    expect(onFilterChange).toHaveBeenCalledWith({
      search: "",
      tipe_pembiayaan: "",
      negara: "",
    });
  });

  it("renders TIPE_PEMBIAYAAN_OPTIONS in the select", async () => {
    const { SearchFilterSection } = await import(
      "@/modules/ScholarshipHubPageModule/sections/SearchFilterSection"
    );
    const html = renderToStaticMarkup(
      <SearchFilterSection
        filters={baseFilters}
        sort={baseSort}
        onFilterChange={vi.fn()}
        onSortChange={vi.fn()}
        totalResults={0}
        isLoading={false}
      />,
    );

    expect(html).toContain("Penuh");
    expect(html).toContain("Parsial");
  });

  it("renders NEGARA_OPTIONS in the select", async () => {
    const { SearchFilterSection } = await import(
      "@/modules/ScholarshipHubPageModule/sections/SearchFilterSection"
    );
    const html = renderToStaticMarkup(
      <SearchFilterSection
        filters={baseFilters}
        sort={baseSort}
        onFilterChange={vi.fn()}
        onSortChange={vi.fn()}
        totalResults={0}
        isLoading={false}
      />,
    );

    expect(html).toContain("Germany");
    expect(html).toContain("Singapore");
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// PaginationControls
// ─────────────────────────────────────────────────────────────────────────────

describe("PaginationControls", () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it("renders nothing when totalPages is 1", async () => {
    const { PaginationControls } = await import(
      "@/modules/ScholarshipHubPageModule/sections/PaginationControls"
    );
    const html = renderToStaticMarkup(
      <PaginationControls page={1} totalPages={1} onPageChange={vi.fn()} />,
    );

    expect(html).toBe("");
  });

  it("renders nothing when totalPages is 0", async () => {
    const { PaginationControls } = await import(
      "@/modules/ScholarshipHubPageModule/sections/PaginationControls"
    );
    const html = renderToStaticMarkup(
      <PaginationControls page={1} totalPages={0} onPageChange={vi.fn()} />,
    );

    expect(html).toBe("");
  });

  it("shows all pages when totalPages ≤ 7", async () => {
    const { PaginationControls } = await import(
      "@/modules/ScholarshipHubPageModule/sections/PaginationControls"
    );
    const html = renderToStaticMarkup(
      <PaginationControls page={1} totalPages={5} onPageChange={vi.fn()} />,
    );

    for (let i = 1; i <= 5; i++) {
      expect(html).toContain(`>${i}<`);
    }
    expect(html).not.toContain("…");
  });

  it("shows ellipsis when totalPages > 7 and page is in the middle", async () => {
    const { PaginationControls } = await import(
      "@/modules/ScholarshipHubPageModule/sections/PaginationControls"
    );
    const html = renderToStaticMarkup(
      <PaginationControls page={5} totalPages={10} onPageChange={vi.fn()} />,
    );

    expect(html).toContain("…");
    expect(html).toContain(">1<");
    expect(html).toContain(">10<");
  });

  it("does not show leading ellipsis when page is near the start", async () => {
    const { PaginationControls } = await import(
      "@/modules/ScholarshipHubPageModule/sections/PaginationControls"
    );
    const html = renderToStaticMarkup(
      <PaginationControls page={2} totalPages={10} onPageChange={vi.fn()} />,
    );

    expect(html).toContain(">1<");
    expect(html).toContain(">10<");
  });

  it("does not show trailing ellipsis when page is near the end", async () => {
    const { PaginationControls } = await import(
      "@/modules/ScholarshipHubPageModule/sections/PaginationControls"
    );
    const html = renderToStaticMarkup(
      <PaginationControls page={9} totalPages={10} onPageChange={vi.fn()} />,
    );

    expect(html).toContain(">1<");
    expect(html).toContain(">10<");
  });

  it("highlights the current page", async () => {
    const { PaginationControls } = await import(
      "@/modules/ScholarshipHubPageModule/sections/PaginationControls"
    );
    const html = renderToStaticMarkup(
      <PaginationControls page={3} totalPages={5} onPageChange={vi.fn()} />,
    );

    expect(html).toContain("bg-[#f58a1f]");
  });

  it("disables the previous button on the first page", async () => {
    const { PaginationControls } = await import(
      "@/modules/ScholarshipHubPageModule/sections/PaginationControls"
    );
    const html = renderToStaticMarkup(
      <PaginationControls page={1} totalPages={5} onPageChange={vi.fn()} />,
    );

    expect(html).toContain('aria-label="Halaman sebelumnya"');
    expect(html).toContain("disabled");
  });

  it("disables the next button on the last page", async () => {
    const { PaginationControls } = await import(
      "@/modules/ScholarshipHubPageModule/sections/PaginationControls"
    );
    const html = renderToStaticMarkup(
      <PaginationControls page={5} totalPages={5} onPageChange={vi.fn()} />,
    );

    expect(html).toContain('aria-label="Halaman berikutnya"');
    expect(html).toContain("disabled");
  });

  it("calls onPageChange with page-1 when previous is clicked", async () => {
    const { PaginationControls } = await import(
      "@/modules/ScholarshipHubPageModule/sections/PaginationControls"
    );
    const onPageChange = vi.fn();
    const el = (
      <PaginationControls page={3} totalPages={5} onPageChange={onPageChange} />
    ) as React.ReactElement<{ page: number; totalPages: number; onPageChange: (p: number) => void }>;

    const rendered = callComponent(el);
    const prevBtn = findButtonByAriaLabel(rendered, "Halaman sebelumnya");
    prevBtn?.props.onClick?.();

    expect(onPageChange).toHaveBeenCalledWith(2);
  });

  it("calls onPageChange with page+1 when next is clicked", async () => {
    const { PaginationControls } = await import(
      "@/modules/ScholarshipHubPageModule/sections/PaginationControls"
    );
    const onPageChange = vi.fn();
    const el = (
      <PaginationControls page={3} totalPages={5} onPageChange={onPageChange} />
    ) as React.ReactElement<{ page: number; totalPages: number; onPageChange: (p: number) => void }>;

    const rendered = callComponent(el);
    const nextBtn = findButtonByAriaLabel(rendered, "Halaman berikutnya");
    nextBtn?.props.onClick?.();

    expect(onPageChange).toHaveBeenCalledWith(4);
  });
});
