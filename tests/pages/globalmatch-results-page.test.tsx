import React from "react";
import { renderToStaticMarkup } from "react-dom/server";

const {
  pushMock,
  getSubmissionDetailsMock,
  useParamsMock,
  useEffectMock,
  useStateMock,
} = vi.hoisted(() => ({
  pushMock: vi.fn(),
  getSubmissionDetailsMock: vi.fn(),
  useParamsMock: vi.fn(() => ({ id: "submission-123" })),
  useEffectMock: vi.fn(),
  useStateMock: vi.fn(),
}));

vi.mock("react", async () => {
  const actual = await vi.importActual<typeof import("react")>("react");

  return {
    ...actual,
    useEffect: useEffectMock,
    useState: useStateMock,
  };
});

vi.mock("next/navigation", () => ({
  useParams: () => useParamsMock(),
  useRouter: () => ({
    push: pushMock,
  }),
}));

vi.mock("lucide-react", () => ({
  ArrowLeft: () => <svg data-testid="arrow-left" />,
  Loader2: () => <svg data-testid="loader" />,
}));

vi.mock("@/components/ui/button", () => ({
  Button: ({ children, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) => (
    <button {...props}>{children}</button>
  ),
}));

vi.mock("@/features/globalmatch/services/recommendation.service", () => ({
  getSubmissionDetails: (...args: unknown[]) => getSubmissionDetailsMock(...args),
}));

vi.mock("@/modules/GlobalmatchPageModule/components/ResultsPage/RecommendationDisplay", () => ({
  RecommendationDisplay: ({ result }: { result: { submission_id: string } }) => (
    <div data-testid="recommendation-display">result:{result.submission_id}</div>
  ),
}));

describe("/globalmatch/results/[id] page", () => {
  type CallableElement = React.ReactElement<Record<string, unknown>> & {
    type: (props: Record<string, unknown>) => React.ReactNode;
  };

  function isFunctionElement(
    node: unknown
  ): node is CallableElement {
    return React.isValidElement(node) && typeof node.type === "function";
  }

  function isElementWithChildren(
    node: unknown
  ): node is React.ReactElement<{ children?: React.ReactNode }> {
    return React.isValidElement(node);
  }

  beforeEach(() => {
    pushMock.mockReset();
    getSubmissionDetailsMock.mockReset();
    useParamsMock.mockReturnValue({ id: "submission-123" });
    useEffectMock.mockImplementation(() => {});
    useStateMock.mockReset();
    vi.stubGlobal("location", {
      reload: vi.fn(),
    });
    vi.stubGlobal("sessionStorage", {
      getItem: vi.fn(() => null),
      removeItem: vi.fn(),
    });
  });

  function setStateSequence(result: unknown, isLoading: boolean, error: string | null) {
    useStateMock
      .mockImplementationOnce(() => [result, vi.fn()])
      .mockImplementationOnce(() => [isLoading, vi.fn()])
      .mockImplementationOnce(() => [error, vi.fn()]);
  }

  function extractText(node: unknown): string {
    if (node == null) {
      return "";
    }

    if (typeof node === "string" || typeof node === "number") {
      return String(node);
    }

    if (Array.isArray(node)) {
      return node.map(extractText).join("");
    }

    if (!isElementWithChildren(node)) {
      return "";
    }

    if (isFunctionElement(node)) {
      return extractText(node.type(node.props));
    }

    return extractText(React.Children.toArray(node.props.children));
  }

  function findButtonByText(node: unknown, text: string): { props: { onClick?: () => void } } | null {
    if (node == null || typeof node === "string" || typeof node === "number") {
      return null;
    }

    if (Array.isArray(node)) {
      for (const child of node) {
        const match = findButtonByText(child, text);
        if (match) {
          return match;
        }
      }
      return null;
    }

    if (!isElementWithChildren(node)) {
      return null;
    }

    if (isFunctionElement(node)) {
      return findButtonByText(node.type(node.props), text);
    }

    const children = React.Children.toArray(node.props.children);
    const directText = extractText(children).trim();

    if (node.type === "button" && directText === text) {
      return node as { props: { onClick?: () => void } };
    }

    return findButtonByText(children, text);
  }

  it("renders a cached result from session storage", async () => {
    const setResultMock = vi.fn();
    const setLoadingMock = vi.fn();
    const setErrorMock = vi.fn();
    const cachedResult = {
      submission_id: "submission-123",
      status: "completed",
      result_set_id: "result-1",
      result: {
        student_profile_summary: {
          academic_background: "cached",
          experience_summary: "",
          strengths: [],
          improvement_areas: [],
          preferred_themes: [],
          raw_text: "",
        },
        top_recommendations: [],
        selection_reasoning: "cached",
        application_strategy: {
          ambitious: "",
          target: "",
          balanced_option: "",
        },
        final_notes: [],
      },
    };

    vi.stubGlobal("sessionStorage", {
      getItem: vi.fn(() => JSON.stringify(cachedResult)),
      removeItem: vi.fn(),
    });
    useStateMock
      .mockImplementationOnce(() => [null, setResultMock])
      .mockImplementationOnce(() => [true, setLoadingMock])
      .mockImplementationOnce(() => [null, setErrorMock]);
    useEffectMock.mockImplementation((callback: () => void) => {
      callback();
    });

    const { default: GlobalmatchResultsPage } = await import("@/app/globalmatch/results/[id]/page");

    renderToStaticMarkup(<GlobalmatchResultsPage />);

    await Promise.resolve();

    expect(sessionStorage.getItem).toHaveBeenCalledWith("globalmatch_result_submission-123");
    expect(getSubmissionDetailsMock).not.toHaveBeenCalled();
    expect(setErrorMock).toHaveBeenCalledWith(null);
    expect(setResultMock).toHaveBeenCalledWith(cachedResult);
    expect(setLoadingMock).toHaveBeenCalledWith(false);
  });

  it("fetches fallback results when cache is missing", async () => {
    const setResultMock = vi.fn();
    const setLoadingMock = vi.fn();
    const setErrorMock = vi.fn();
    useStateMock
      .mockImplementationOnce(() => [null, setResultMock])
      .mockImplementationOnce(() => [true, setLoadingMock])
      .mockImplementationOnce(() => [null, setErrorMock]);
    useEffectMock.mockImplementation((callback: () => void) => {
      callback();
    });
    getSubmissionDetailsMock.mockResolvedValue({
      submission_id: "submission-123",
      status: "completed",
      latest_result: {
        result_set_id: "result-2",
        results: [
          {
            rank_no: 1,
            university_name: "Test University",
            program_name: "Computer Science",
            country: "Australia",
            fit_score: 88,
            fit_level: "high",
            overview: "overview",
            why_this_university: "why uni",
            why_this_program: "why program",
            reason_summary: "reason",
            pros: ["pro"],
            cons: ["con"],
          },
        ],
      },
    });

    const { default: GlobalmatchResultsPage } = await import("@/app/globalmatch/results/[id]/page");

    renderToStaticMarkup(<GlobalmatchResultsPage />);

    await Promise.resolve();
    await Promise.resolve();

    expect(getSubmissionDetailsMock).toHaveBeenCalledWith("submission-123");
    expect(setResultMock).toHaveBeenCalledWith(
      expect.objectContaining({
        submission_id: "submission-123",
        status: "completed",
        result_set_id: "result-2",
      })
    );
    expect(setLoadingMock).toHaveBeenCalledWith(false);
  });

  it("maps incomplete server payloads using the route submission id and processing status", async () => {
    const setResultMock = vi.fn();
    const setLoadingMock = vi.fn();
    const setErrorMock = vi.fn();
    useStateMock
      .mockImplementationOnce(() => [null, setResultMock])
      .mockImplementationOnce(() => [true, setLoadingMock])
      .mockImplementationOnce(() => [null, setErrorMock]);
    useEffectMock.mockImplementation((callback: () => void) => {
      callback();
    });
    getSubmissionDetailsMock.mockResolvedValue({
      submission_id: "",
      status: "queued",
      latest_result: {
        result_set_id: "result-queued",
        results: [
          {
            rank_no: 2,
            university_name: "Fallback University",
            program_name: "Data Science",
            country: "Singapore",
            fit_score: 73,
            fit_level: "medium",
            overview: "fallback overview",
            why_this_university: "fallback university",
            why_this_program: "fallback program",
            reason_summary: "",
            pros: ["small class"],
            cons: ["competitive"],
          },
        ],
      },
    });

    const { default: GlobalmatchResultsPage } = await import("@/app/globalmatch/results/[id]/page");

    renderToStaticMarkup(<GlobalmatchResultsPage />);

    await Promise.resolve();
    await Promise.resolve();

    expect(setErrorMock).toHaveBeenCalledWith(null);
    expect(setResultMock).toHaveBeenCalledWith(
      expect.objectContaining({
        submission_id: "submission-123",
        status: "processing",
        result_set_id: "result-queued",
      })
    );
    expect(setLoadingMock).toHaveBeenCalledWith(false);
  });

  it("stores a friendly error when the server returns no usable recommendation", async () => {
    const setResultMock = vi.fn();
    const setLoadingMock = vi.fn();
    const setErrorMock = vi.fn();
    useStateMock
      .mockImplementationOnce(() => [null, setResultMock])
      .mockImplementationOnce(() => [true, setLoadingMock])
      .mockImplementationOnce(() => [null, setErrorMock]);
    useEffectMock.mockImplementation((callback: () => void) => {
      callback();
    });
    getSubmissionDetailsMock.mockResolvedValue({
      submission_id: "submission-123",
      status: "processing",
      latest_result: {
        result_set_id: "result-3",
        results: [],
      },
    });

    const { default: GlobalmatchResultsPage } = await import("@/app/globalmatch/results/[id]/page");

    renderToStaticMarkup(<GlobalmatchResultsPage />);

    await Promise.resolve();
    await Promise.resolve();

    expect(setResultMock).not.toHaveBeenCalled();
    expect(setErrorMock).toHaveBeenCalledWith("Hasil rekomendasi tidak ditemukan. Silakan submit ulang.");
    expect(setLoadingMock).toHaveBeenCalledWith(false);
  });

  it("stores thrown service errors", async () => {
    const setLoadingMock = vi.fn();
    const setErrorMock = vi.fn();
    useStateMock
      .mockImplementationOnce(() => [null, vi.fn()])
      .mockImplementationOnce(() => [true, setLoadingMock])
      .mockImplementationOnce(() => [null, setErrorMock]);
    useEffectMock.mockImplementation((callback: () => void) => {
      callback();
    });
    getSubmissionDetailsMock.mockRejectedValue(new Error("Server sedang sibuk"));

    const { default: GlobalmatchResultsPage } = await import("@/app/globalmatch/results/[id]/page");

    renderToStaticMarkup(<GlobalmatchResultsPage />);

    await Promise.resolve();
    await Promise.resolve();

    expect(setErrorMock).toHaveBeenCalledWith("Server sedang sibuk");
    expect(setLoadingMock).toHaveBeenCalledWith(false);
  });

  it("stores a default message when a non-Error value is thrown", async () => {
    const setLoadingMock = vi.fn();
    const setErrorMock = vi.fn();
    useStateMock
      .mockImplementationOnce(() => [null, vi.fn()])
      .mockImplementationOnce(() => [true, setLoadingMock])
      .mockImplementationOnce(() => [null, setErrorMock]);
    useEffectMock.mockImplementation((callback: () => void) => {
      callback();
    });
    getSubmissionDetailsMock.mockRejectedValue("unexpected");

    const { default: GlobalmatchResultsPage } = await import("@/app/globalmatch/results/[id]/page");

    renderToStaticMarkup(<GlobalmatchResultsPage />);

    await Promise.resolve();
    await Promise.resolve();

    expect(setErrorMock).toHaveBeenCalledWith("Gagal memuat hasil rekomendasi");
    expect(setLoadingMock).toHaveBeenCalledWith(false);
  });

  it("renders the loading state", async () => {
    setStateSequence(null, true, null);

    const { default: GlobalmatchResultsPage } = await import("@/app/globalmatch/results/[id]/page");

    const html = renderToStaticMarkup(<GlobalmatchResultsPage />);

    expect(html).toContain("Memuat hasil...");
    expect(html).toContain("Mohon tunggu sebentar");
  });

  it("renders the success state", async () => {
    setStateSequence(
      {
        submission_id: "submission-123",
      },
      false,
      null
    );

    const { default: GlobalmatchResultsPage } = await import("@/app/globalmatch/results/[id]/page");

    const html = renderToStaticMarkup(<GlobalmatchResultsPage />);

    expect(html).toContain("result:submission-123");
  });

  it("renders the error state", async () => {
    setStateSequence(null, false, "Server sedang sibuk");

    const { default: GlobalmatchResultsPage } = await import("@/app/globalmatch/results/[id]/page");

    const html = renderToStaticMarkup(<GlobalmatchResultsPage />);

    expect(html).toContain("Terjadi Kesalahan");
    expect(html).toContain("Server sedang sibuk");
    expect(html).toContain("Coba Lagi");
  });

  it("handles the back action", async () => {
    setStateSequence(null, true, null);

    const { default: GlobalmatchResultsPage } = await import("@/app/globalmatch/results/[id]/page");

    const tree = GlobalmatchResultsPage();
    const backButton = findButtonByText(tree, "Kembali");

    backButton?.props.onClick?.();

    expect(sessionStorage.removeItem).toHaveBeenCalledWith("globalmatch_result_submission-123");
    expect(pushMock).toHaveBeenCalledWith("/globalmatch");
  });

  it("handles the new submission action", async () => {
    setStateSequence(null, true, null);

    const { default: GlobalmatchResultsPage } = await import("@/app/globalmatch/results/[id]/page");

    const tree = GlobalmatchResultsPage();
    const submitButton = findButtonByText(tree, "Submit Baru");

    submitButton?.props.onClick?.();

    expect(sessionStorage.removeItem).toHaveBeenCalledWith("globalmatch_result_submission-123");
    expect(pushMock).toHaveBeenCalledWith("/globalmatch");
  });

  it("handles the retry action from the error state", async () => {
    setStateSequence(null, false, "Server sedang sibuk");

    const { default: GlobalmatchResultsPage } = await import("@/app/globalmatch/results/[id]/page");

    const tree = GlobalmatchResultsPage();
    const retryButton = findButtonByText(tree, "Coba Lagi");

    retryButton?.props.onClick?.();

    expect(globalThis.location.reload).toHaveBeenCalledTimes(1);
  });

  it("maps preferred_countries from preferences array", async () => {
    const setResultMock = vi.fn();
    const setLoadingMock = vi.fn();
    const setErrorMock = vi.fn();
    useStateMock
      .mockImplementationOnce(() => [null, setResultMock])
      .mockImplementationOnce(() => [true, setLoadingMock])
      .mockImplementationOnce(() => [null, setErrorMock]);
    useEffectMock.mockImplementation((callback: () => void) => {
      callback();
    });
    getSubmissionDetailsMock.mockResolvedValue({
      submission_id: "submission-123",
      status: "completed",
      preferences: [
        { pref_key: "countries", pref_value: "Germany" },
        { pref_key: "countries", pref_value: "Australia" },
        { pref_key: "other", pref_value: "ignored" },
      ],
      latest_result: {
        result_set_id: "result-pref",
        results: [
          {
            rank_no: 1,
            university_name: "TU Munich",
            program_name: "Engineering",
            country: "Germany",
            fit_score: 90,
            fit_level: "high",
            overview: "o",
            why_this_university: "w",
            why_this_program: "p",
            reason_summary: "r",
            pros: [],
            cons: [],
          },
        ],
      },
    });

    const { default: GlobalmatchResultsPage } = await import("@/app/globalmatch/results/[id]/page");
    renderToStaticMarkup(<GlobalmatchResultsPage />);
    await Promise.resolve();
    await Promise.resolve();

    expect(setResultMock).toHaveBeenCalledWith(
      expect.objectContaining({
        preferred_countries: ["Germany", "Australia"],
      })
    );
  });

  it("sets failed error message when status is failed", async () => {
    const setResultMock = vi.fn();
    const setLoadingMock = vi.fn();
    const setErrorMock = vi.fn();
    useStateMock
      .mockImplementationOnce(() => [null, setResultMock])
      .mockImplementationOnce(() => [true, setLoadingMock])
      .mockImplementationOnce(() => [null, setErrorMock]);
    useEffectMock.mockImplementation((callback: () => void) => {
      callback();
    });
    getSubmissionDetailsMock.mockResolvedValue({
      submission_id: "submission-123",
      status: "failed",
      latest_result: null,
    });

    const { default: GlobalmatchResultsPage } = await import("@/app/globalmatch/results/[id]/page");
    renderToStaticMarkup(<GlobalmatchResultsPage />);
    await Promise.resolve();
    await Promise.resolve();

    expect(setResultMock).not.toHaveBeenCalled();
    expect(setErrorMock).toHaveBeenCalledWith("Proses rekomendasi gagal. Silakan submit ulang.");
    expect(setLoadingMock).toHaveBeenCalledWith(false);
  });

  it("breaks and sets not-found error when status is non-processing with no results", async () => {
    const setResultMock = vi.fn();
    const setLoadingMock = vi.fn();
    const setErrorMock = vi.fn();
    useStateMock
      .mockImplementationOnce(() => [null, setResultMock])
      .mockImplementationOnce(() => [true, setLoadingMock])
      .mockImplementationOnce(() => [null, setErrorMock]);
    useEffectMock.mockImplementation((callback: () => void) => {
      callback();
    });
    getSubmissionDetailsMock.mockResolvedValue({
      submission_id: "submission-123",
      status: "completed",
      latest_result: {
        result_set_id: "result-empty",
        results: [],
      },
    });

    const { default: GlobalmatchResultsPage } = await import("@/app/globalmatch/results/[id]/page");
    renderToStaticMarkup(<GlobalmatchResultsPage />);
    await Promise.resolve();
    await Promise.resolve();

    expect(setResultMock).not.toHaveBeenCalled();
    expect(setErrorMock).toHaveBeenCalledWith("Hasil rekomendasi tidak ditemukan. Silakan submit ulang.");
    expect(setLoadingMock).toHaveBeenCalledWith(false);
  });

  it("uses production poll settings and delays between attempts when NODE_ENV is not test", async () => {
    const origNodeEnv = process.env.NODE_ENV;
    process.env.NODE_ENV = "production";
    vi.useFakeTimers();

    const setResultMock = vi.fn();
    const setLoadingMock = vi.fn();
    const setErrorMock = vi.fn();
    useStateMock
      .mockImplementationOnce(() => [null, setResultMock])
      .mockImplementationOnce(() => [true, setLoadingMock])
      .mockImplementationOnce(() => [null, setErrorMock]);
    useEffectMock.mockImplementation((callback: () => void) => {
      callback();
    });

    // First attempt: processing with no results → triggers poll delay
    // Second attempt: failed → exits loop via setError
    getSubmissionDetailsMock
      .mockResolvedValueOnce({
        submission_id: "submission-123",
        status: "processing",
        latest_result: null,
      })
      .mockResolvedValueOnce({
        submission_id: "submission-123",
        status: "failed",
      });

    const { default: GlobalmatchResultsPage } = await import("@/app/globalmatch/results/[id]/page");
    renderToStaticMarkup(<GlobalmatchResultsPage />);

    // First getSubmissionDetails resolves → fallbackResult null, status processing → delay starts
    await Promise.resolve();
    await Promise.resolve();

    // Advance 3000ms to fire the production poll delay timer
    await vi.advanceTimersByTimeAsync(3000);

    // Second getSubmissionDetails resolves → status failed → setError
    await Promise.resolve();
    await Promise.resolve();

    expect(setErrorMock).toHaveBeenCalledWith("Proses rekomendasi gagal. Silakan submit ulang.");
    expect(setLoadingMock).toHaveBeenCalledWith(false);

    process.env.NODE_ENV = origNodeEnv;
    vi.useRealTimers();
  });

  it("handles the back action from the error state", async () => {
    setStateSequence(null, false, "Server sedang sibuk");

    const { default: GlobalmatchResultsPage } = await import("@/app/globalmatch/results/[id]/page");

    const tree = GlobalmatchResultsPage();
    const backHomeButton = findButtonByText(tree, "Kembali ke Beranda");

    backHomeButton?.props.onClick?.();

    expect(sessionStorage.removeItem).toHaveBeenCalledWith("globalmatch_result_submission-123");
    expect(pushMock).toHaveBeenCalledWith("/globalmatch");
  });

  it("falls back to empty array when program.pros or program.cons is not an array", async () => {
    const setResultMock = vi.fn();
    const setLoadingMock = vi.fn();
    const setErrorMock = vi.fn();
    useStateMock
      .mockImplementationOnce(() => [null, setResultMock])
      .mockImplementationOnce(() => [true, setLoadingMock])
      .mockImplementationOnce(() => [null, setErrorMock]);
    useEffectMock.mockImplementation((callback: () => void) => {
      callback();
    });
    getSubmissionDetailsMock.mockResolvedValue({
      submission_id: "submission-123",
      status: "completed",
      latest_result: {
        result_set_id: "result-nonarr",
        results: [
          {
            rank_no: 1,
            university_name: "Test University",
            program_name: "Test Program",
            country: "Australia",
            fit_score: 75,
            fit_level: "medium",
            overview: "o",
            why_this_university: "w",
            why_this_program: "p",
            reason_summary: "r",
            pros: "not-an-array",
            cons: null,
          },
        ],
      },
    });

    const { default: GlobalmatchResultsPage } = await import("@/app/globalmatch/results/[id]/page");
    renderToStaticMarkup(<GlobalmatchResultsPage />);
    await Promise.resolve();
    await Promise.resolve();

    expect(setResultMock).toHaveBeenCalledWith(
      expect.objectContaining({
        result: expect.objectContaining({
          student_profile_summary: expect.objectContaining({
            key_strengths: [],
            considerations: [],
          }),
        }),
      }),
    );
  });

  it("uses fallback messages when reason_summary is absent", async () => {
    const setResultMock = vi.fn();
    const setLoadingMock = vi.fn();
    const setErrorMock = vi.fn();
    useStateMock
      .mockImplementationOnce(() => [null, setResultMock])
      .mockImplementationOnce(() => [true, setLoadingMock])
      .mockImplementationOnce(() => [null, setErrorMock]);
    useEffectMock.mockImplementation((callback: () => void) => {
      callback();
    });
    getSubmissionDetailsMock.mockResolvedValue({
      submission_id: "submission-123",
      status: "completed",
      latest_result: {
        result_set_id: "result-no-summary",
        results: [
          {
            rank_no: 1,
            university_name: "No Summary University",
            // program_name intentionally omitted to cover the ?? "studi yang dipilih" fallback
            country: "Canada",
            fit_score: 70,
            fit_level: "medium",
            overview: "o",
            why_this_university: "w",
            why_this_program: "p",
            // reason_summary and program_name intentionally omitted → undefined
            pros: [],
            cons: [],
          },
        ],
      },
    });

    const { default: GlobalmatchResultsPage } = await import("@/app/globalmatch/results/[id]/page");
    renderToStaticMarkup(<GlobalmatchResultsPage />);
    await Promise.resolve();
    await Promise.resolve();

    expect(setResultMock).toHaveBeenCalledWith(
      expect.objectContaining({
        result: expect.objectContaining({
          student_profile_summary: expect.objectContaining({
            academic_background: expect.stringContaining("Kamu menunjukkan"),
          }),
          selection_reasoning: "Urutan rekomendasi disusun dari skor kecocokan terbaru.",
        }),
      }),
    );
  });

  it("maps all optional program fields when they are explicitly provided", async () => {
    const setResultMock = vi.fn();
    const setLoadingMock = vi.fn();
    const setErrorMock = vi.fn();
    useStateMock
      .mockImplementationOnce(() => [null, setResultMock])
      .mockImplementationOnce(() => [true, setLoadingMock])
      .mockImplementationOnce(() => [null, setErrorMock]);
    useEffectMock.mockImplementation((callback: () => void) => {
      callback();
    });
    getSubmissionDetailsMock.mockResolvedValue({
      submission_id: "submission-123",
      status: "completed",
      latest_result: {
        result_set_id: "result-opt",
        results: [
          {
            rank_no: 1,
            source_rec_result_id: "src-rec-1",
            rec_result_id: "rec-1",
            admission_id: "adm-1",
            university_name: "Opt University",
            program_name: "Opt Program",
            country: "Japan",
            fit_score: 80,
            admission_chance_score: 75,
            overall_recommendation_score: 82,
            fit_level: "high",
            admission_difficulty: "hard",
            score_breakdown: {
              academic_fit: 80,
              preference_match: 78,
              curriculum_relevance: 82,
              admission_chance: 75,
            },
            preference_reasoning: ["Strong academic background"],
            match_evidence: ["High GPA match"],
            scholarship_recommendations: [{ name: "MEXT" }],
            overview: "o",
            why_this_university: "w",
            why_this_program: "p",
            reason_summary: "Good fit",
            pros: ["top ranked"],
            cons: [],
          },
        ],
      },
    });

    const { default: GlobalmatchResultsPage } = await import("@/app/globalmatch/results/[id]/page");
    renderToStaticMarkup(<GlobalmatchResultsPage />);
    await Promise.resolve();
    await Promise.resolve();

    expect(setResultMock).toHaveBeenCalledWith(
      expect.objectContaining({
        result: expect.objectContaining({
          top_recommendations: expect.arrayContaining([
            expect.objectContaining({
              source_rec_result_id: "src-rec-1",
              admission_chance_score: 75,
              overall_recommendation_score: 82,
              admission_difficulty: "hard",
              preference_reasoning: ["Strong academic background"],
              match_evidence: ["High GPA match"],
              scholarship_recommendations: [{ name: "MEXT" }],
            }),
          ]),
        }),
      }),
    );
  });

  it("builds application strategy correctly with two programs", async () => {
    const setResultMock = vi.fn();
    const setLoadingMock = vi.fn();
    const setErrorMock = vi.fn();
    useStateMock
      .mockImplementationOnce(() => [null, setResultMock])
      .mockImplementationOnce(() => [true, setLoadingMock])
      .mockImplementationOnce(() => [null, setErrorMock]);
    useEffectMock.mockImplementation((callback: () => void) => {
      callback();
    });
    getSubmissionDetailsMock.mockResolvedValue({
      submission_id: "submission-123",
      status: "completed",
      latest_result: {
        result_set_id: "result-2progs",
        results: [
          {
            rank_no: 1,
            university_name: "Alpha University",
            program_name: "Alpha Program",
            country: "USA",
            fit_score: 90,
            fit_level: "high",
            overview: "o1",
            why_this_university: "w1",
            why_this_program: "p1",
            reason_summary: "Great fit",
            pros: [],
            cons: [],
          },
          {
            rank_no: 2,
            university_name: "Beta University",
            program_name: "Beta Program",
            country: "UK",
            fit_score: 80,
            fit_level: "medium",
            overview: "o2",
            why_this_university: "w2",
            why_this_program: "p2",
            reason_summary: "Good fit",
            pros: [],
            cons: [],
          },
        ],
      },
    });

    const { default: GlobalmatchResultsPage } = await import("@/app/globalmatch/results/[id]/page");
    renderToStaticMarkup(<GlobalmatchResultsPage />);
    await Promise.resolve();
    await Promise.resolve();

    expect(setResultMock).toHaveBeenCalledWith(
      expect.objectContaining({
        result: expect.objectContaining({
          application_strategy: expect.objectContaining({
            target: "Beta University — Beta Program",
            balanced_option: "Beta University — Beta Program",
          }),
        }),
      }),
    );
  });

  it("builds application strategy correctly with three programs", async () => {
    const setResultMock = vi.fn();
    const setLoadingMock = vi.fn();
    const setErrorMock = vi.fn();
    useStateMock
      .mockImplementationOnce(() => [null, setResultMock])
      .mockImplementationOnce(() => [true, setLoadingMock])
      .mockImplementationOnce(() => [null, setErrorMock]);
    useEffectMock.mockImplementation((callback: () => void) => {
      callback();
    });
    getSubmissionDetailsMock.mockResolvedValue({
      submission_id: "submission-123",
      status: "completed",
      latest_result: {
        result_set_id: "result-3progs",
        results: [
          {
            rank_no: 1,
            university_name: "Alpha University",
            program_name: "Alpha Program",
            country: "USA",
            fit_score: 90,
            fit_level: "high",
            overview: "o1",
            why_this_university: "w1",
            why_this_program: "p1",
            reason_summary: "r1",
            pros: [],
            cons: [],
          },
          {
            rank_no: 2,
            university_name: "Beta University",
            program_name: "Beta Program",
            country: "UK",
            fit_score: 80,
            fit_level: "medium",
            overview: "o2",
            why_this_university: "w2",
            why_this_program: "p2",
            reason_summary: "r2",
            pros: [],
            cons: [],
          },
          {
            rank_no: 3,
            university_name: "Gamma University",
            program_name: "Gamma Program",
            country: "Germany",
            fit_score: 70,
            fit_level: "medium",
            overview: "o3",
            why_this_university: "w3",
            why_this_program: "p3",
            reason_summary: "r3",
            pros: [],
            cons: [],
          },
        ],
      },
    });

    const { default: GlobalmatchResultsPage } = await import("@/app/globalmatch/results/[id]/page");
    renderToStaticMarkup(<GlobalmatchResultsPage />);
    await Promise.resolve();
    await Promise.resolve();

    expect(setResultMock).toHaveBeenCalledWith(
      expect.objectContaining({
        result: expect.objectContaining({
          application_strategy: {
            ambitious: "Alpha University — Alpha Program",
            target: "Beta University — Beta Program",
            balanced_option: "Gamma University — Gamma Program",
          },
        }),
      }),
    );
  });
});
