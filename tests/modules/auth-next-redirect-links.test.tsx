// @vitest-environment jsdom

import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen } from "@testing-library/react";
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
  default: ({ alt }: { alt: string }) => <div data-testid="mock-image" aria-label={alt} />,
}));

vi.mock("@/lib/auth-context", () => ({
  useAuth: () => ({
    login: authLoginMock,
    register: authRegisterMock,
  }),
}));

let LoginFormSection: (props: Record<string, never>) => JSX.Element;
let RegisterFormSection: (props: Record<string, never>) => JSX.Element;

describe("auth next redirect links", () => {
  beforeAll(async () => {
    const loginModule = await import("@/modules/LoginPageModule/sections/LoginFormSection");
    const registerModule = await import("@/modules/RegisterPageModule/sections/RegisterFormSection");
    LoginFormSection = loginModule.LoginFormSection;
    RegisterFormSection = registerModule.RegisterFormSection;
  });

  beforeEach(() => {
    navigationState.nextParam = null;
    routerPushMock.mockReset();
    authLoginMock.mockReset();
    authRegisterMock.mockReset();
  });

  afterEach(() => {
    cleanup();
  });

  it("passes safe next path from login page to register link", () => {
    navigationState.nextParam = "/program/program-1?tab=requirements";
    render(<LoginFormSection />);

    expect(screen.getByRole("link", { name: "Buat akun" })).toHaveAttribute(
      "href",
      "/register?next=%2Fprogram%2Fprogram-1%3Ftab%3Drequirements",
    );
  }, 15_000);

  it("drops unsafe next path from login page register link", () => {
    navigationState.nextParam = "//evil.example/path";
    render(<LoginFormSection />);

    expect(screen.getByRole("link", { name: "Buat akun" })).toHaveAttribute("href", "/register");
  }, 15_000);

  it("passes safe next path from register page to login link", () => {
    navigationState.nextParam = "/program/program-2?tab=benefits";
    render(<RegisterFormSection />);

    expect(screen.getByRole("link", { name: "Masuk" })).toHaveAttribute(
      "href",
      "/login?next=%2Fprogram%2Fprogram-2%3Ftab%3Dbenefits",
    );
  }, 15_000);

  it("drops unsafe next path from register page login link", () => {
    navigationState.nextParam = "//evil.example/path";
    render(<RegisterFormSection />);

    expect(screen.getByRole("link", { name: "Masuk" })).toHaveAttribute("href", "/login");
  }, 15_000);
});
