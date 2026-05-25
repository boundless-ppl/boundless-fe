import React from "react";
import { renderToStaticMarkup } from "react-dom/server";

vi.mock("@/modules/ScholarshipHubPageModule", () => ({
  ScholarshipHubPageModule: () => <div data-testid="scholarship-hub-module" />,
}));

vi.mock("@/modules/ScholarshipDetailPageModule", () => ({
  ScholarshipDetailPageModule: ({ scholarshipId }: { scholarshipId: string }) => (
    <div data-testid="scholarship-detail-module">id:{scholarshipId}</div>
  ),
}));

vi.mock("@/app/scholarship/loading", () => ({
  default: () => <div data-testid="scholarship-list-loading" />,
}));

vi.mock("@/app/scholarship/[id]/loading", () => ({
  default: () => <div data-testid="scholarship-detail-loading" />,
}));

describe("scholarship pages", () => {
  beforeEach(() => {
    vi.resetModules();
  });

  describe("/scholarship page", () => {
    it("renders ScholarshipHubPageModule inside Suspense", async () => {
      const { default: ScholarshipHubPage } = await import(
        "@/app/scholarship/page"
      );
      const html = renderToStaticMarkup(<ScholarshipHubPage />);

      expect(html).toContain('data-testid="scholarship-hub-module"');
    });

    it("exports correct metadata", async () => {
      const { metadata } = await import("@/app/scholarship/page");

      expect(metadata.title).toBe("Scholarship Hub | Boundless");
      expect(metadata.description).toBe(
        "Temukan beasiswa aktif untuk perjalanan akademikmu",
      );
    });
  });

  describe("/scholarship/[id] page", () => {
    it("renders ScholarshipDetailPageModule with the resolved id", async () => {
      const { default: ScholarshipDetailPage } = await import(
        "@/app/scholarship/[id]/page"
      );
      const html = renderToStaticMarkup(
        await ScholarshipDetailPage({ params: Promise.resolve({ id: "abc-123" }) }),
      );

      expect(html).toContain('data-testid="scholarship-detail-module"');
      expect(html).toContain("id:abc-123");
    });

    it("exports correct metadata", async () => {
      const { metadata } = await import("@/app/scholarship/[id]/page");

      expect(metadata.title).toBe("Detail Beasiswa | Boundless");
    });
  });
});
