// @vitest-environment jsdom

import "@testing-library/jest-dom/vitest";
import { render, screen } from "@testing-library/react";
import type { ReactNode } from "react";

const routerPushMock = vi.fn();
const authLoginMock = vi.fn();
const authRegisterMock = vi.fn();

const navigationState = {
  nextParam: null as string | null,
};

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: routerPushMock }),
  useSearchParams: () => ({
    get: (key: string) => (key === "next" ? navigationState.nextParam : null),
  }),
}));

vi.mock("next/link", () => ({
  default: ({ href, children, ...props }: { href: string; children: ReactNode }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

vi.mock("next/image", () => ({
  default: ({ alt, ...props }: { alt: string }) => <img alt={alt} {...props} />,
}));

vi.mock("@/lib/auth-context", () => ({
  useAuth: () => ({
    login: authLoginMock,
    register: authRegisterMock,
  }),
}));

describe("auth next redirect links", () => {
  beforeEach(() => {
    navigationState.nextParam = null;
    routerPushMock.mockReset();
    authLoginMock.mockReset();
    authRegisterMock.mockReset();
  });

  it("passes safe next path from login page to register link", async () => {
    navigationState.nextParam = "/program/program-1?tab=requirements";
    const { LoginFormSection } = await import("@/modules/LoginPageModule/sections/LoginFormSection");

    render(<LoginFormSection />);

    expect(screen.getByRole("link", { name: "Buat akun" })).toHaveAttribute(
      "href",
      "/register?next=%2Fprogram%2Fprogram-1%3Ftab%3Drequirements",
    );
  });

  it("drops unsafe next path from login page register link", async () => {
    navigationState.nextParam = "//evil.example/path";
    const { LoginFormSection } = await import("@/modules/LoginPageModule/sections/LoginFormSection");

    render(<LoginFormSection />);

    expect(screen.getByRole("link", { name: "Buat akun" })).toHaveAttribute("href", "/register");
  });

  it("passes safe next path from register page to login link", async () => {
    navigationState.nextParam = "/program/program-2?tab=benefits";
    const { RegisterFormSection } = await import("@/modules/RegisterPageModule/sections/RegisterFormSection");

    render(<RegisterFormSection />);

    expect(screen.getByRole("link", { name: "Masuk" })).toHaveAttribute(
      "href",
      "/login?next=%2Fprogram%2Fprogram-2%3Ftab%3Dbenefits",
    );
  });

  it("drops unsafe next path from register page login link", async () => {
    navigationState.nextParam = "//evil.example/path";
    const { RegisterFormSection } = await import("@/modules/RegisterPageModule/sections/RegisterFormSection");

    render(<RegisterFormSection />);

    expect(screen.getByRole("link", { name: "Masuk" })).toHaveAttribute("href", "/login");
  });
});
