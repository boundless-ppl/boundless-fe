import React from "react";
import { renderToStaticMarkup } from "react-dom/server";

vi.mock("next/link", () => ({
  default: ({ href, children }: { href: string; children: React.ReactNode }) => (
    <a href={href}>{children}</a>
  ),
}));

vi.mock("next/image", () => ({
  default: ({ src, alt }: { src: string; alt: string }) => (
    <img src={src} alt={alt} />
  ),
}));

vi.mock("@/components/ui/button", () => ({
  Button: ({ children, asChild: _asChild, ...props }: React.PropsWithChildren<{ asChild?: boolean }>) => (
    <div {...props}>{children}</div>
  ),
}));

describe("NotFound page", () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it("renders the 404 error code and heading", async () => {
    const { default: NotFound } = await import("@/app/not-found");
    const html = renderToStaticMarkup(<NotFound />);

    expect(html).toContain("404");
    expect(html).toContain("OOPS");
  });

  it("renders the description text", async () => {
    const { default: NotFound } = await import("@/app/not-found");
    const html = renderToStaticMarkup(<NotFound />);

    expect(html).toContain("halaman yang Anda tuju tidak dapat ditemukan");
  });

  it("renders the homepage link", async () => {
    const { default: NotFound } = await import("@/app/not-found");
    const html = renderToStaticMarkup(<NotFound />);

    expect(html).toContain('href="/"');
    expect(html).toContain("Kembali ke Homepage");
  });

  it("renders the world map image", async () => {
    const { default: NotFound } = await import("@/app/not-found");
    const html = renderToStaticMarkup(<NotFound />);

    expect(html).toContain('src="/dunia.png"');
    expect(html).toContain('alt="World map"');
  });
});
