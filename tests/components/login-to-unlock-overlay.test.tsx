// @vitest-environment jsdom

import "@testing-library/jest-dom/vitest";
import { render, screen } from "@testing-library/react";
import type { ReactNode } from "react";

const navigationState = {
  pathname: "/program/abc-123",
  search: "tab=requirements&from=program-hub",
};

vi.mock("next/navigation", () => ({
  usePathname: () => navigationState.pathname,
  useSearchParams: () => new URLSearchParams(navigationState.search),
}));

vi.mock("next/link", () => ({
  default: ({ href, children, ...props }: { href: string; children: ReactNode }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

describe("LoginToUnlockOverlay", () => {
  it("builds login redirect href with the current path and query", async () => {
    const { LoginToUnlockOverlay } = await import("@/components/LoginToUnlockOverlay");

    render(<LoginToUnlockOverlay />);

    const link = screen.getByRole("link", { name: "Login untuk buka detail" });
    expect(link).toHaveAttribute(
      "href",
      "/login?next=%2Fprogram%2Fabc-123%3Ftab%3Drequirements%26from%3Dprogram-hub",
    );
  });

  it("builds login redirect href without query when none is present", async () => {
    navigationState.search = "";
    const { LoginToUnlockOverlay } = await import("@/components/LoginToUnlockOverlay");

    render(<LoginToUnlockOverlay />);

    const link = screen.getByRole("link", { name: "Login untuk buka detail" });
    expect(link).toHaveAttribute("href", "/login?next=%2Fprogram%2Fabc-123");
  });
});
