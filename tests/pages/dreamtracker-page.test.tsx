import React from "react";
import { renderToStaticMarkup } from "react-dom/server";

vi.mock("@/modules/DreamtrackerPageModule", () => ({
  DreamtrackerPageModule: () => <div data-testid="dreamtracker-module" />,
}));

describe("/dreamtracker page", () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it("renders DreamtrackerPageModule inside Suspense", async () => {
    const { default: DreamtrackerPage } = await import("@/app/dreamtracker/page");
    const html = renderToStaticMarkup(<DreamtrackerPage />);

    expect(html).toContain('data-testid="dreamtracker-module"');
  });

  it("includes a Suspense fallback spinner", async () => {
    const { default: DreamtrackerPage } = await import("@/app/dreamtracker/page");
    const suspenseElement = DreamtrackerPage() as React.ReactElement<{ fallback: React.ReactNode }>;

    expect(suspenseElement.props.fallback).toBeDefined();
    const fallbackHtml = renderToStaticMarkup(suspenseElement.props.fallback as React.ReactElement);
    expect(fallbackHtml).toContain("animate-spin");
  });
});
