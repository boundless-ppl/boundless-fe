import { renderToStaticMarkup } from "react-dom/server";

const { cookiesGetMock, redirectMock, isAccessTokenExpiredMock, getSubscriptionPackagesMock } =
  vi.hoisted(() => ({
    cookiesGetMock: vi.fn(),
    redirectMock: vi.fn(() => {
      throw new Error("NEXT_REDIRECT");
    }),
    isAccessTokenExpiredMock: vi.fn(),
    getSubscriptionPackagesMock: vi.fn(),
  }));

vi.mock("next/headers", () => ({
  cookies: () =>
    Promise.resolve({
      get: cookiesGetMock,
    }),
}));

vi.mock("next/navigation", () => ({
  redirect: redirectMock,
}));

vi.mock("@/features/auth/utils/access-token", () => ({
  isAccessTokenExpired: isAccessTokenExpiredMock,
}));

vi.mock("@/features/payment/services/payment.service", () => ({
  getSubscriptionPackages: () => getSubscriptionPackagesMock(),
}));

vi.mock("@/modules/HomePageModule", () => ({
  HomePageModule: ({ initialPackages }: { initialPackages?: unknown[] }) => (
    <div data-has-packages={initialPackages ? "true" : "false"}>home page module</div>
  ),
}));

describe("home page", () => {
  beforeEach(() => {
    cookiesGetMock.mockReset();
    redirectMock.mockClear();
    isAccessTokenExpiredMock.mockReset();
    getSubscriptionPackagesMock.mockReset();
    cookiesGetMock.mockReturnValue(undefined);
    isAccessTokenExpiredMock.mockReturnValue(true);
    getSubscriptionPackagesMock.mockResolvedValue({ data: null, error: null });
  });

  it("renders the homepage module from /", async () => {
    const { default: Page } = await import("@/app/page");

    const html = renderToStaticMarkup(await Page());

    expect(html).toContain("home page module");
    expect(html).toContain('data-has-packages="false"');
  });

  it("passes packages to HomePageModule when subscription packages are available", async () => {
    getSubscriptionPackagesMock.mockResolvedValue({
      data: { packages: [{ subscription_id: "pkg-1" }] },
      error: null,
    });

    const { default: Page } = await import("@/app/page");

    const html = renderToStaticMarkup(await Page());

    expect(html).toContain("home page module");
    expect(html).toContain('data-has-packages="true"');
  });

  it("redirects authenticated users from / to /dashboard", async () => {
    cookiesGetMock.mockReturnValue({ value: "valid-access-token" });
    isAccessTokenExpiredMock.mockReturnValue(false);

    const { default: Page } = await import("@/app/page");

    await expect(Page()).rejects.toThrow("NEXT_REDIRECT");
    expect(redirectMock).toHaveBeenCalledWith("/dashboard");
  });
});
