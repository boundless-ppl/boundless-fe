const trackMock = vi.fn();

vi.mock("@/lib/amplitude", () => ({
  default: { track: trackMock },
}));

describe("trackEvent", () => {
  beforeEach(() => {
    vi.resetModules();
    trackMock.mockReset();
  });

  it("calls amplitude.track with event name and properties", async () => {
    const { trackEvent } = await import("@/lib/track-event");

    trackEvent("button_click", { page: "home" });

    expect(trackMock).toHaveBeenCalledWith("button_click", { page: "home" });
  });

  it("calls amplitude.track with only the event name when properties are absent", async () => {
    const { trackEvent } = await import("@/lib/track-event");

    trackEvent("page_view");

    expect(trackMock).toHaveBeenCalledWith("page_view", undefined);
  });

  it("returns early without calling track when amplitude.track is not a function", async () => {
    const amplitudeModule = await import("@/lib/amplitude");
    (amplitudeModule.default as { track: unknown }).track = null;

    const { trackEvent } = await import("@/lib/track-event");
    trackEvent("ignored_event");

    expect(trackMock).not.toHaveBeenCalled();
  });
});
