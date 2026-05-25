// @vitest-environment jsdom

import "@testing-library/jest-dom/vitest";
import { render, screen } from "@testing-library/react";
import type { ProgramDetail } from "@/lib/api-types";

vi.mock("@/components/LoginToUnlockOverlay", () => ({
  LoginToUnlockOverlay: () => <div data-testid="login-overlay">overlay</div>,
}));

const programDetailFixture: ProgramDetail = {
  program_id: "program-1",
  nama: "MSc Computer Science",
  jenjang: "S2",
  bahasa: "English",
  program_url: "https://example.edu/program",
  universitas: {
    university_id: "uni-1",
    nama: "National University of Singapore",
    kota: "Singapore",
    negara: "Singapore",
    ranking: 3,
    website: "nus.edu.sg",
  },
  admission_paths: [
    {
      admission_id: "adm-1",
      nama: "Global Admission",
      intake: "Fall 2027",
      deadline: "2027-02-28",
      requires_supervisor: false,
      website_url: "admission.nus.edu.sg",
    },
  ],
  funding: [
    {
      funding_id: "funding-1",
      nama_beasiswa: "Scholar A",
      provider: "Provider A",
      tipe_pembiayaan: "Penuh",
      persyaratan: ["TOEFL", "CV", ""],
      benefit: ["Tuition Fee", "Living Allowance"],
    },
    {
      funding_id: "funding-2",
      nama_beasiswa: "Scholar B",
      provider: "Provider B",
      tipe_pembiayaan: "Parsial",
      persyaratan: ["TOEFL", "Essay"],
      benefit: ["Living Allowance", "Health Insurance"],
    },
  ],
};

describe("ProgramDetailSections", () => {
  it("shows lock overlays for requirements and benefits when locked", async () => {
    const { ProgramDetailSections } = await import("@/modules/ProgramDetailPageModule/sections/ProgramDetailSections");

    const { container } = render(<ProgramDetailSections program={programDetailFixture} isLocked />);

    expect(screen.getAllByTestId("login-overlay")).toHaveLength(2);
    expect(container.querySelectorAll('div[class*="blur-\\[6px\\]"]')).toHaveLength(2);
    expect(screen.getByText("Timeline & Deadline")).toBeInTheDocument();
    expect(screen.getByText("University")).toBeInTheDocument();
  });

  it("renders deduplicated requirement and benefit items", async () => {
    const { ProgramDetailSections } = await import("@/modules/ProgramDetailPageModule/sections/ProgramDetailSections");

    render(<ProgramDetailSections program={programDetailFixture} isLocked={false} />);

    expect(screen.queryByTestId("login-overlay")).not.toBeInTheDocument();
    expect(screen.getAllByText("TOEFL")).toHaveLength(1);
    expect(screen.getAllByText("Living Allowance")).toHaveLength(1);
    expect(screen.getByText("Essay")).toBeInTheDocument();
    expect(screen.getByText("Health Insurance")).toBeInTheDocument();
  });
});
