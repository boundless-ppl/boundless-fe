// @vitest-environment jsdom

import "@testing-library/jest-dom/vitest";
import { render, screen, waitFor } from "@testing-library/react";
import type { ProgramDetail } from "@/lib/api-types";

const authState = {
  isAuthenticated: false,
  isLoading: false,
};

const getProgramByIdMock = vi.fn();
const headerSpy = vi.fn();
const sectionsSpy = vi.fn();

vi.mock("@/lib/auth-context", () => ({
  useAuth: () => authState,
}));

vi.mock("@/features/programhub/services/program.service", () => ({
  getProgramById: (...args: unknown[]) => getProgramByIdMock(...args),
}));

vi.mock("@/modules/ProgramDetailPageModule/sections/ProgramDetailHeader", () => ({
  ProgramDetailHeader: ({ program }: { program: ProgramDetail }) => {
    headerSpy(program);
    return <div data-testid="program-detail-header">{program.nama}</div>;
  },
}));

vi.mock("@/modules/ProgramDetailPageModule/sections/ProgramDetailSections", () => ({
  ProgramDetailSections: ({ isLocked }: { isLocked?: boolean }) => {
    sectionsSpy(isLocked);
    return <div data-testid="program-detail-sections">{String(Boolean(isLocked))}</div>;
  },
}));

const programFixture: ProgramDetail = {
  program_id: "program-1",
  nama: "MSc Data Science",
  jenjang: "S2",
  bahasa: "English",
  universitas: {
    university_id: "uni-1",
    nama: "NUS",
    kota: "Singapore",
    negara: "Singapore",
    ranking: 3,
    website: "https://nus.edu.sg",
  },
  admission_paths: [],
  funding: [],
};

describe("ProgramDetailPageModule", () => {
  beforeEach(() => {
    authState.isAuthenticated = false;
    authState.isLoading = false;
    getProgramByIdMock.mockReset();
    headerSpy.mockReset();
    sectionsSpy.mockReset();
    getProgramByIdMock.mockResolvedValue(programFixture);
  });

  it("locks sections for unauthenticated users", async () => {
    const { ProgramDetailPageModule } = await import("@/modules/ProgramDetailPageModule");

    render(<ProgramDetailPageModule programId="program-1" />);

    await waitFor(() => expect(screen.getByTestId("program-detail-sections")).toBeInTheDocument());

    expect(screen.getByTestId("program-detail-sections")).toHaveTextContent("true");
    expect(getProgramByIdMock).toHaveBeenCalledWith("program-1", expect.objectContaining({ signal: expect.any(AbortSignal) }));
  });

  it("unlocks sections for authenticated users", async () => {
    authState.isAuthenticated = true;
    authState.isLoading = false;
    const { ProgramDetailPageModule } = await import("@/modules/ProgramDetailPageModule");

    render(<ProgramDetailPageModule programId="program-1" />);

    await waitFor(() => expect(screen.getByTestId("program-detail-sections")).toBeInTheDocument());

    expect(screen.getByTestId("program-detail-sections")).toHaveTextContent("false");
  });

  it("keeps sections locked while auth state is still loading", async () => {
    authState.isAuthenticated = true;
    authState.isLoading = true;
    const { ProgramDetailPageModule } = await import("@/modules/ProgramDetailPageModule");

    render(<ProgramDetailPageModule programId="program-1" />);

    await waitFor(() => expect(screen.getByTestId("program-detail-sections")).toBeInTheDocument());

    expect(screen.getByTestId("program-detail-sections")).toHaveTextContent("true");
  });
});
