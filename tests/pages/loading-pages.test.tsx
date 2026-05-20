import React from "react";
import { renderToStaticMarkup } from "react-dom/server";

describe("loading pages", () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it("renders DreamtrackerLoading with skeleton", async () => {
    const { default: DreamtrackerLoading } = await import(
      "@/app/dreamtracker/loading"
    );
    const html = renderToStaticMarkup(<DreamtrackerLoading />);

    expect(html).toContain("animate-pulse");
    expect(html).toContain("min-h-screen");
  });

  it("renders GlobalmatchResultLoading with skeleton", async () => {
    const { default: GlobalmatchResultLoading } = await import(
      "@/app/globalmatch/results/[id]/loading"
    );
    const html = renderToStaticMarkup(<GlobalmatchResultLoading />);

    expect(html).toContain("animate-pulse");
    expect(html).toContain("min-h-screen");
  });

  it("renders LoginLoading with skeleton", async () => {
    const { default: LoginLoading } = await import("@/app/login/loading");
    const html = renderToStaticMarkup(<LoginLoading />);

    expect(html).toContain("animate-pulse");
    expect(html).toContain("min-h-[90vh]");
  });

  it("renders RegisterLoading with skeleton", async () => {
    const { default: RegisterLoading } = await import("@/app/register/loading");
    const html = renderToStaticMarkup(<RegisterLoading />);

    expect(html).toContain("animate-pulse");
    expect(html).toContain("min-h-[90vh]");
  });

  it("renders scholarship detail Loading with repeating skeleton cards", async () => {
    const { default: ScholarshipDetailLoading } = await import(
      "@/app/scholarship/[id]/loading"
    );
    const html = renderToStaticMarkup(<ScholarshipDetailLoading />);

    expect(html).toContain("animate-pulse");
    expect(html).toContain("min-h-screen");
  });

  it("renders scholarship list Loading with grid skeleton", async () => {
    const { default: ScholarshipListLoading } = await import(
      "@/app/scholarship/loading"
    );
    const html = renderToStaticMarkup(<ScholarshipListLoading />);

    expect(html).toContain("animate-pulse");
    expect(html).toContain("min-h-screen");
  });
});
